import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Doctors from './pages/Doctors.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login'
import Navbar from './components/Navbar.jsx'
import MYProfile from './pages/MYProfile.jsx'
import Patients from './pages/Patients.jsx'
import MyOpintment from './pages/MyOpintment.jsx'
import Appointment from './pages/Appointment.jsx'
import Chats from './pages/Chats.jsx'
import Reports from './pages/Reports.jsx'
import Footer from './components/Footer.jsx'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'



const App = () => {
  return (
    <div className="mx-4 sm:mx-[10%]">
      <ToastContainer />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:speciality" element={<Doctors />} />
        <Route path='/login' element={<Login />} />
        <Route path='/chats' element={<Chats />} />
        <Route path="/contact" element={<Contact />} />
        <Route path='/my-profile' element={<MYProfile />} />
        <Route path='/reports' element={<Reports />} />
        <Route path='/patients' element={<Patients />} />
        <Route path='/my-appointments' element={<MyOpintment />} />
        <Route path='/appointment/:docId' element={<Appointment />} />
      </Routes>
      <Footer />
      
    </div>
  )
}

export default App
