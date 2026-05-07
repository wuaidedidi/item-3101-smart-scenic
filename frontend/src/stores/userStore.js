import { create } from 'zustand'

const useUserStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || null,

  setLogin: (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    set({ token, user })
  },

  updateUser: (data) => {
    set((state) => {
      const updated = { ...state.user, ...data }
      localStorage.setItem('user', JSON.stringify(updated))
      return { user: updated }
    })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ token: null, user: null })
  },

  isLoggedIn: () => {
    return !!localStorage.getItem('token')
  }
}))

export default useUserStore
