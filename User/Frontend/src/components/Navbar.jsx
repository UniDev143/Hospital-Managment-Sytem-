import React from 'react'
import {assets} from '../assets/assets'
import { NavLink } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { useState, useContext } from 'react'
import { AppContext } from '../context/Context'

const Navbar = () => {
    const navigate = useNavigate();
    const [showMenu ,SetShowMenu] = useState(false);
    const { token, logout } = useContext(AppContext);
  return (
    <div className='flex item-center justify-between text-sm py-4 mb-5 border-b border-b-gray-400'>
        <img onClick={() =>navigate('/')} className='w-44 cursor-pointer' src={assets.logo} alt="" />
        <ul className='hidden md:flex item-start gap-5 font-medium'>
            <NavLink to={'/'}>
                <li className='py-1'>Home</li>
                <hr className='border-none outline-none h-0.5 bg-[#5f6fff] w-3/5 m-auto hidden'/>
            </NavLink>
            <NavLink to={'/doctors'}>
                <li className='py-1'>All Doctors</li>
                <hr className='border-none outline-none h-0.5 bg-[#5f6fff] w-3/5 m-auto hidden'/>
            </NavLink>
            <NavLink to={'/about'}>
                <li className='py-1'>About</li>
                <hr className='border-none outline-none h-0.5 bg-[#5f6fff] w-3/5 m-auto hidden'/>
            </NavLink>
            <NavLink to={'/contact'}>
                <li className='py-1'>Contact</li>
                <hr className='border-none outline-none h-0.5 bg-[#5f6fff] w-3/5 m-auto hidden'/>
            </NavLink>
        </ul>
        <div className='flex items-center gap-4'>
            {
                token? 
                <div className='flex items-center gap-2 cursor-pointer group relative'>
                    <img className='w-8 rounded-full' src={assets.profile_pic} alt="" />
                    <img className='w-2.5' src={assets.dropdown_icon} alt="" />
                    <div className='absolute top-0 right-0 pt-14 text-base font-medium text-gray-600 z-20 hidden group-hover:block'>
                        <div className='min-w-48 bg-stone-100 rounded flex flex-col gap-4 p-4'>
                            <p onClick={() => navigate('/my-profile')} className='hover:text-black cursor-pointer'>My Profile</p>
                            <p onClick={() => navigate('/reports')} className='hover:text-black cursor-pointer'>Reports</p>
                            <p onClick={() => navigate('/patients')} className='hover:text-black cursor-pointer'>Patients</p>
                            <p onClick={() => navigate('/chats')} className='hover:text-black cursor-pointer'>Chats</p>
                            <p onClick={() => navigate('/my-appointments')} className='hover:text-black cursor-pointer'>My appointments</p>
                            <p onClick={() => {logout(); navigate('/')}} className='hover:text-black cursor-pointer'>Logout</p>
                        </div>
                    </div>
                </div> 

                :
                <button onClick={() => navigate('/login')} className='px-8 py-3 bg-[#5f6fff] text-white rounded-full hover:bg-[#4f5fee] hidden md:block'>Login</button>

            }
            
        </div>
    </div>
  )
}

export default Navbar
