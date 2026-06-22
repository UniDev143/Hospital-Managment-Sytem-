import React from 'react'
import { assets } from '../assets/assets'

const About = () => {
  return (
    <div className='px-4 sm:px-8 lg:px-16'>
      {/* About Section */}
      <div className='text-center text-3xl pt-14 text-gray-500'>
        <p className='inline-block relative'>
          ABOUT <span className='text-gray-700 font-semibold'>US</span>
          <span className='absolute left-1/2 -translate-x-1/2 -bottom-2 h-1 w-20 bg-primary'></span>
        </p>
      </div>

      <div className='my-16 flex flex-col md:flex-row gap-12 items-center'>
        <img 
          className='w-full md:max-w-[380px] rounded-lg shadow-xl hover:scale-105 transition-transform duration-500' 
          src={assets.about_image} 
          alt="About" 
        />
        <div className='flex flex-col justify-center gap-6 md:w-2/4 text-base text-gray-600'>
          <p className='leading-relaxed'>Welcome to <span className='font-semibold text-primary'>Prescripto</span>, your trusted partner in managing your healthcare needs conveniently and efficiently. At Prescripto, we understand the challenges individuals face when it comes to scheduling doctor appointments and managing their health records.</p>
          <p className='leading-relaxed'>Prescripto is committed to excellence in healthcare technology. We continuously strive to enhance our platform, integrating the latest advancements to improve user experience and deliver superior service. Whether you're booking your first appointment or managing ongoing care, Prescripto is here to support you every step of the way.</p>
          <div className='bg-blue-50 border-l-4 border-primary p-4 rounded-r-lg'>
            <b className='text-gray-800 text-lg'>Our Vision</b>
            <p className='mt-2 leading-relaxed'>Our vision at Prescripto is to create a seamless healthcare experience for every user. We aim to bridge the gap between patients and healthcare providers, making it easier for you to access the care you need, when you need it.</p>
          </div>
        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className='text-center text-2xl my-12'>
        <p className='inline-block relative'>
          WHY <span className='text-gray-700 font-semibold'>CHOOSE US</span>
          <span className='absolute left-1/2 -translate-x-1/2 -bottom-2 h-1 w-24 bg-primary'></span>
        </p>
      </div>

      <div className='flex flex-col md:flex-row mb-20 gap-6'>
        <div className='border border-gray-200 rounded-xl px-10 md:px-16 py-12 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white hover:shadow-2xl hover:scale-105 transition-all duration-500 text-gray-600 cursor-pointer group bg-white'>
          <div className='w-12 h-12 bg-blue-100 group-hover:bg-white rounded-full flex items-center justify-center mb-2'>
            <svg className='w-6 h-6 text-primary group-hover:text-primary' fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <b className='text-lg'>EFFICIENCY:</b>
          <p className='leading-relaxed'>Streamlined appointment scheduling that fits into your busy lifestyle.</p>
        </div>
        <div className='border border-gray-200 rounded-xl px-10 md:px-16 py-12 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white hover:shadow-2xl hover:scale-105 transition-all duration-500 text-gray-600 cursor-pointer group bg-white'>
          <div className='w-12 h-12 bg-blue-100 group-hover:bg-white rounded-full flex items-center justify-center mb-2'>
            <svg className='w-6 h-6 text-primary group-hover:text-primary' fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <b className='text-lg'>CONVENIENCE:</b>
          <p className='leading-relaxed'>Access to a network of trusted healthcare professionals in your area.</p>
        </div>
        <div className='border border-gray-200 rounded-xl px-10 md:px-16 py-12 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white hover:shadow-2xl hover:scale-105 transition-all duration-500 text-gray-600 cursor-pointer group bg-white'>
          <div className='w-12 h-12 bg-blue-100 group-hover:bg-white rounded-full flex items-center justify-center mb-2'>
            <svg className='w-6 h-6 text-primary group-hover:text-primary' fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <b className='text-lg'>PERSONALIZATION:</b>
          <p className='leading-relaxed'>Tailored recommendations and reminders to help you stay on top of your health.</p>
        </div>
      </div>
    </div>
  )
}

export default About
