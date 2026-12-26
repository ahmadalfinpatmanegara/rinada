import { Navigate, Route, Routes } from 'react-router-dom';
import { useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import Storefront from './components/Storefront';
import { getSettings } from './utils/storage';
function AdminLogin(){const [user,setUser]=useState(''),[pass,setPass]=useState(''),[error,setError]=useState('');const submit=e=>{e.preventDefault();const s=getSettings();if(user===s.adminUsername&&pass===s.adminPassword){localStorage.setItem('admin_session','true');location.reload()}else setError('Username atau password salah.')};return <main className="login"><form className="admin-card" onSubmit={submit}><h1>Rinada Admin</h1><input placeholder="Username" value={user} onChange={e=>setUser(e.target.value)}/><input placeholder="Password" type="password" value={pass} onChange={e=>setPass(e.target.value)}/><button className="primary">Masuk</button>{error&&<p className="error">{error}</p>}</form></main>}
export default function App(){return <Routes><Route path="/" element={<Storefront/>}/><Route path="/admin" element={localStorage.getItem('admin_session')==='true'?<AdminDashboard/>:<AdminLogin/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
