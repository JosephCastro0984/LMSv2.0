import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'
import { isDuplicateEmailError } from '../lib/errors'
import { EMAIL_DOMAIN, MAX_USER_LOANS, MAX_USER_RESERVATIONS, isActiveStatus } from '../lib/constants'

const LibraryContext = createContext(null)

export function LibraryProvider({ children }) {
  const { session } = useAuth()
  const showToast = useToast()

  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const reserveBusy = useRef(false)

  const isAuthenticated = session.isAuthenticated
  const role = session.role
  const userId = session.user?.id

  // ---------- Load everything from Supabase ----------
  const loadLibraryData = useCallback(async () => {
    const [booksRes, membersRes, loansRes] = await Promise.all([
      supabase.from('books').select('*'),
      supabase.from('members').select('*'),
      supabase.from('borrowings').select('*'),
    ])
    if (booksRes.error) throw booksRes.error
    if (membersRes.error) throw membersRes.error
    if (loansRes.error) throw loansRes.error

    const data = {
      books: booksRes.data || [],
      members: membersRes.data || [],
      borrowings: loansRes.data || [],
    }
    setBooks(data.books)
    setMembers(data.members)
    setBorrowings(data.borrowings)
    return data
  }, [])

  // Load when someone signs in, clear when they sign out
  useEffect(() => {
    if (!isAuthenticated) {
      setBooks([])
      setMembers([])
      setBorrowings([])
      setLoadError(null)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    setLoadError(null)

    loadLibraryData()
      .then((data) => {
        if (cancelled) return
        if (role === 'Admin') {
          const waiting = data.borrowings.filter((l) => l.status === 'Reserved').length
          if (waiting > 0) {
            showToast(`${waiting} reservation${waiting > 1 ? 's' : ''} waiting for pickup confirmation.`, 'warning')
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load library data:', err)
        if (!cancelled) setLoadError(err.message || 'Could not load library data.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isAuthenticated, role, userId, loadLibraryData, showToast])

  // Live updates for admins: any change to borrowings reloads the data;
  // new reservations also pop a toast. Needs Realtime enabled for the borrowings table.
  useEffect(() => {
    if (role !== 'Admin') return undefined

    const channel = supabase
      .channel('admin-reservations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'borrowings' }, async (payload) => {
        try {
          const data = await loadLibraryData()
          if (payload.eventType === 'INSERT' && payload.new && payload.new.status === 'Reserved') {
            const book = data.books.find((b) => b.id === payload.new.book_id)
            const member = data.members.find((m) => m.id === payload.new.member_id)
            showToast(
              `New reservation: "${book ? book.title : 'a book'}" by ${member ? member.name : 'a patron'}. Pick up by ${payload.new.pickup_deadline}.`,
              'warning'
            )
          }
        } catch (err) {
          console.error('Realtime refresh failed:', err)
        }
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') console.error('Reservation notifications could not connect.')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [role, loadLibraryData, showToast])

  // ---------- Derived data (replaces the old SQL-style helpers) ----------
  const activeLoanCount = useCallback(
    (memberId) => borrowings.filter((l) => l.member_id === memberId && isActiveStatus(l.status)).length,
    [borrowings]
  )

  // Loans joined with their book + member, newest first
  const loanDetails = useMemo(
    () =>
      borrowings
        .map((l) => {
          const book = books.find((b) => b.id === l.book_id)
          const member = members.find((m) => m.id === l.member_id)
          if (!book || !member) return null
          return {
            id: l.id,
            book_id: l.book_id,
            member_id: l.member_id,
            title: book.title,
            name: member.name,
            issue_date: l.issue_date,
            due_date: l.due_date,
            pickup_deadline: l.pickup_deadline,
            status: l.status,
          }
        })
        .filter(Boolean)
        .sort((a, b) => b.id - a.id),
    [borrowings, books, members]
  )

  const categoryTotals = useMemo(() => {
    const totals = {}
    books.forEach((b) => {
      totals[b.category] = (totals[b.category] || 0) + b.total_copies
    })
    return Object.keys(totals).map((category) => ({ category, cat_total: totals[category] }))
  }, [books])

  const pendingReservationCount = useMemo(
    () => borrowings.filter((l) => l.status === 'Reserved').length,
    [borrowings]
  )

  // ---------- Actions ----------
  // Every action shows its own toast and returns true on success, false on failure.

  const issueBook = useCallback(async ({ bookId, memberId, issueDate, dueDate }) => {
    try {
      const { error } = await supabase.rpc('borrow_book', {
        p_book_id: bookId,
        p_member_id: memberId,
        p_issue_date: issueDate,
        p_due_date: dueDate,
      })
      if (error) throw error
      await loadLibraryData()
      showToast('Book checked out successfully!', 'success')
      return true
    } catch (err) {
      console.error('Issue book error:', err)
      showToast('Checkout failed: ' + err.message, 'error')
      return false
    }
  }, [loadLibraryData, showToast])

  // Patron reserves a book; the database holds the copy until the pickup deadline
  const reserveBook = useCallback(async (bookId, memberId) => {
    if (reserveBusy.current) return false
    reserveBusy.current = true
    try {
      const book = books.find((b) => b.id === bookId)
      const myActive = borrowings.filter((l) => l.member_id === memberId && isActiveStatus(l.status))
      const myReserved = myActive.filter((l) => l.status === 'Reserved')

      if (!book || book.available_copies <= 0) {
        showToast('Sorry, this book is currently out of stock.', 'error')
        return false
      }
      if (myActive.length >= MAX_USER_LOANS) {
        showToast(`Maximum limit of ${MAX_USER_LOANS} active loans reached.`, 'warning')
        return false
      }
      if (myReserved.length >= MAX_USER_RESERVATIONS) {
        showToast(`You can only hold ${MAX_USER_RESERVATIONS} reservations at a time. Pick one up first.`, 'warning')
        return false
      }

      const { data: deadline, error } = await supabase.rpc('reserve_book', { p_book_id: bookId })
      if (error) throw error
      await loadLibraryData()
      showToast(`Reserved "${book.title}"! Pick up by ${deadline}.`, 'success')
      return true
    } catch (err) {
      console.error('Reserve error:', err)
      showToast('Reservation failed: ' + err.message, 'error')
      return false
    } finally {
      reserveBusy.current = false
    }
  }, [books, borrowings, loadLibraryData, showToast])

  // Admin confirms the patron collected the reserved book -> becomes a normal loan
  const confirmPickup = useCallback(async (loanId) => {
    try {
      const { error } = await supabase.rpc('confirm_pickup', { p_loan_id: loanId })
      if (error) throw error
      await loadLibraryData()
      showToast(`Pickup confirmed for loan #${loanId}. The loan has started.`, 'success')
      return true
    } catch (err) {
      console.error('Confirm pickup error:', err)
      showToast('Confirm pickup failed: ' + err.message, 'error')
      return false
    }
  }, [loadLibraryData, showToast])

  const returnBook = useCallback(async (loanId) => {
    try {
      const loan = borrowings.find((l) => l.id === loanId)
      if (!loan || !(loan.status === 'Issued' || loan.status === 'Overdue')) return false

      const { error } = await supabase.rpc('return_book', { p_loan_id: loanId })
      if (error) throw error
      await loadLibraryData()
      showToast(`Loan #${loanId} checked in successfully!`, 'success')
      return true
    } catch (err) {
      console.error('Return error:', err)
      showToast('Return failed: ' + err.message, 'error')
      return false
    }
  }, [borrowings, loadLibraryData, showToast])

  // ----- Books -----
  const addBook = useCallback(async ({ title, author, category, isbn, copies }) => {
    try {
      const { error } = await supabase.from('books').insert({
        title,
        author,
        category,
        isbn,
        total_copies: copies,
        available_copies: copies,
      })
      if (error) throw error
      await loadLibraryData()
      showToast('New book successfully saved!', 'success')
      return true
    } catch (err) {
      console.error('Add book error:', err)
      showToast('Failed to add book: ' + err.message, 'error')
      return false
    }
  }, [loadLibraryData, showToast])

  const updateBook = useCallback(async (bookId, { title, author, category, isbn, totalCopies }) => {
    // Count the copies that are really out (reserved, issued or overdue) from the loan records,
    // instead of trusting the stored counter, so an old wrong number is not carried forward
    const borrowedCopies = borrowings.filter((l) => l.book_id === bookId && isActiveStatus(l.status)).length

    if (totalCopies < borrowedCopies) {
      showToast(`Cannot set total copies below ${borrowedCopies}. Some copies are currently borrowed.`, 'error')
      return false
    }

    try {
      const { error } = await supabase
        .from('books')
        .update({
          title,
          author,
          category,
          isbn,
          total_copies: totalCopies,
          available_copies: totalCopies - borrowedCopies,
        })
        .eq('id', bookId)
      if (error) throw error
      await loadLibraryData()
      showToast('Book successfully updated!', 'success')
      return true
    } catch (err) {
      console.error('Edit book error:', err)
      showToast('Failed to update book: ' + err.message, 'error')
      return false
    }
  }, [borrowings, loadLibraryData, showToast])

  const deleteBook = useCallback(async (bookId) => {
    const book = books.find((b) => b.id === bookId)
    if (!book) {
      showToast('Book not found.', 'error')
      return false
    }

    try {
      // Look up this book's loan history
      const { data: loans, error: checkError } = await supabase
        .from('borrowings')
        .select('id, status')
        .eq('book_id', bookId)
      if (checkError) throw checkError

      const records = loans || []
      const activeLoans = records.filter((l) => isActiveStatus(l.status))

      // Books that are still checked out or reserved can never be deleted
      if (activeLoans.length > 0) {
        showToast(`Cannot delete this book: ${activeLoans.length} loan(s) or reservation(s) are still active.`, 'error')
        return false
      }

      const historyNote =
        records.length > 0 ? `\n\nThis will also permanently delete its ${records.length} past loan record(s).` : ''
      if (!window.confirm(`Are you sure you want to delete "${book.title}"?${historyNote}`)) return false

      // Remove the loan history first, then the book
      if (records.length > 0) {
        const { error: loanError } = await supabase.from('borrowings').delete().eq('book_id', bookId)
        if (loanError) throw loanError
      }
      const { error } = await supabase.from('books').delete().eq('id', bookId)
      if (error) throw error

      await loadLibraryData()
      showToast('Book successfully deleted!', 'success')
      return true
    } catch (err) {
      console.error('Delete book error:', err)
      showToast('Failed to delete book: ' + err.message, 'error')
      return false
    }
  }, [books, loadLibraryData, showToast])

  // ----- Members -----
  const addMember = useCallback(async ({ name, email, role: memberRole, department, password }) => {
    const cleanEmail = email.trim().toLowerCase()

    if (!cleanEmail.endsWith(EMAIL_DOMAIN)) {
      showToast(`Please use a valid ${EMAIL_DOMAIN} email address.`, 'error')
      return false
    }
    if (password.length < 6) {
      showToast('Password must contain at least 6 characters.', 'error')
      return false
    }
    if (members.some((m) => (m.email || '').toLowerCase() === cleanEmail)) {
      showToast('A member with this email already exists.', 'error')
      return false
    }

    try {
      const { data, error } = await supabase.functions.invoke('create-member', {
        body: { name, email: cleanEmail, password, role: memberRole, department },
      })
      if (error) {
        const response = error.context
        if (
          response instanceof Response &&
          response.headers.get('content-type')?.includes('application/json')
        ) {
          const payload = await response.clone().json()
          if (typeof payload?.error === 'string') throw new Error(payload.error)
        }
        throw error
      }
      if (data?.error) throw new Error(data.error)

      await loadLibraryData()
      showToast('New member registered successfully!', 'success')
      return true
    } catch (err) {
      console.error('Register member error:', err)
      if (isDuplicateEmailError(err)) {
        showToast('A member with this email already exists.', 'error')
      } else {
        showToast('Failed to register member: ' + err.message, 'error')
      }
      return false
    }
  }, [members, loadLibraryData, showToast])

  const updateMember = useCallback(async (memberId, { name, email, role: memberRole, department }) => {
    const cleanEmail = email.trim().toLowerCase()

    // Block an email that belongs to a different member
    if (members.some((m) => m.id !== memberId && (m.email || '').toLowerCase() === cleanEmail)) {
      showToast('A member with this email already exists.', 'error')
      return false
    }

    try {
      const { error } = await supabase
        .from('members')
        .update({ name, email: cleanEmail, role: memberRole, department })
        .eq('id', memberId)
      if (error) throw error
      await loadLibraryData()
      showToast('Member successfully updated!', 'success')
      return true
    } catch (err) {
      console.error('Edit member error:', err)
      if (isDuplicateEmailError(err)) {
        showToast('A member with this email already exists.', 'error')
      } else {
        showToast('Failed to update member: ' + err.message, 'error')
      }
      return false
    }
  }, [members, loadLibraryData, showToast])

  const deleteMember = useCallback(async (memberId) => {
    const member = members.find((m) => m.id === memberId)
    if (!member) {
      showToast('Member not found.', 'error')
      return false
    }

    try {
      // A member with any borrowing records cannot be deleted
      const { data: records, error: checkError } = await supabase
        .from('borrowings')
        .select('id')
        .eq('member_id', memberId)
        .limit(1)
      if (checkError) throw checkError

      if (records && records.length > 0) {
        showToast('Cannot delete this member because they have borrowing records.', 'error')
        return false
      }
      if (!window.confirm(`Are you sure you want to delete "${member.name}"?`)) return false

      const { error } = await supabase.from('members').delete().eq('id', memberId)
      if (error) throw error

      await loadLibraryData()
      showToast('Member successfully deleted!', 'success')
      return true
    } catch (err) {
      console.error('Delete member error:', err)
      showToast('Failed to delete member: ' + err.message, 'error')
      return false
    }
  }, [members, loadLibraryData, showToast])

  const value = {
    books,
    members,
    borrowings,
    loading,
    loadError,
    reload: loadLibraryData,
    activeLoanCount,
    loanDetails,
    categoryTotals,
    pendingReservationCount,
    issueBook,
    reserveBook,
    confirmPickup,
    returnBook,
    addBook,
    updateBook,
    deleteBook,
    addMember,
    updateMember,
    deleteMember,
  }

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

export function useLibrary() {
  return useContext(LibraryContext)
}
