import React, {useEffect, useState} from 'react'
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import BudgetAnalyzerAI from './pages/BudgetAnalyzerAI'
import FinCoachHub from './pages/FinCoachHub'
import { initFirebase, auth } from './firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'

try {
  initFirebase()
} catch (error) {
  console.warn('Firebase init error:', error)
}

export default function App(){
  const [user, setUser] = useState(null)
  const navigate = useNavigate()
  
  useEffect(()=>{
    // Check if auth is properly initialized (has app property from Firebase)
    if (!auth || !auth.app) {
      // Firebase not configured, stay on login page
      setUser(null)
      return
    }
    
    try {
      const unsub = onAuthStateChanged(auth, u=>{
        setUser(u)
        const currentPath = window.location.pathname
        if(u){
          if(!currentPath.startsWith('/app')){
            navigate('/app', { replace: true })
          }
        } else {
          if(currentPath !== '/'){
            navigate('/', { replace: true })
          }
        }
      })
      return unsub
    } catch (error) {
      console.warn('Auth state listener error:', error)
      setUser(null)
    }
  },[navigate])
  
  const handleSignOut = async () => {
    try {
      if (auth && auth.app) {
        await signOut(auth)
      }
    } catch (error) {
      console.warn('Sign out error:', error)
    }
  }
  
  return (
    <div className='app-root'>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='/app' element={<Dashboard user={user} signOut={handleSignOut} />} />
        <Route path='/app/budget-ai' element={<BudgetAnalyzerAI user={user} signOut={handleSignOut} />} />
        <Route path='/app/fincoach' element={<FinCoachHub user={user} signOut={handleSignOut} />} />
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </div>
  )
}
