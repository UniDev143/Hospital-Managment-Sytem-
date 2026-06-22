import React from 'react'
import { assets } from '../assets/assets'

const Contact = () => {
  return (
    <div className='px-4 sm:px-8 lg:px-16'>
      {/* Contact Header */}
      <div className='text-center text-3xl pt-14 text-gray-500'>
        <p className='inline-block relative'>
          CONTACT <span className='text-gray-700 font-semibold'>US</span>
          <span className='absolute left-1/2 -translate-x-1/2 -bottom-2 h-1 w-20 bg-primary'></span>
        </p>
      </div>

      <div className='my-16 flex flex-col md:flex-row gap-12 mb-28'>
        {/* Left Side - Image & Info */}
        <div className='flex flex-col gap-8 w-full md:w-1/2'>
          <img 
            className='w-full rounded-lg shadow-xl hover:scale-105 transition-transform duration-500' 
            src={assets.contact_image} 
            alt="Contact" 
          />
          
          {/* Contact Information Cards */}
          <div className='space-y-6'>
            <div className='bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 flex items-start gap-4 group'>
              <div className='w-12 h-12 bg-blue-100 group-hover:bg-primary rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300'>
                <svg className='w-6 h-6 text-primary group-hover:text-white transition-colors duration-300' fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <b className='text-gray-800 text-lg block mb-1'>OUR OFFICE</b>
                <p className='text-gray-600 leading-relaxed'>00000 Willms Station<br />Suite 000, Washington, USA</p>
              </div>
            </div>

            <div className='bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 flex items-start gap-4 group'>
              <div className='w-12 h-12 bg-blue-100 group-hover:bg-primary rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300'>
                <svg className='w-6 h-6 text-primary group-hover:text-white transition-colors duration-300' fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <b className='text-gray-800 text-lg block mb-1'>CONTACT INFO</b>
                <p className='text-gray-600 leading-relaxed'>Tel: (000) 000-0000<br />Email: prescripto@gmail.com</p>
              </div>
            </div>

            <div className='bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 flex items-start gap-4 group'>
              <div className='w-12 h-12 bg-blue-100 group-hover:bg-primary rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300'>
                <svg className='w-6 h-6 text-primary group-hover:text-white transition-colors duration-300' fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <b className='text-gray-800 text-lg block mb-1'>CAREERS AT PRESCRIPTO</b>
                <p className='text-gray-600 leading-relaxed'>Learn more about our teams and job openings.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Contact Form */}
        <div className='w-full md:w-1/2'>
          <div className='bg-white border border-gray-200 rounded-xl p-8 shadow-lg'>
            <h3 className='text-2xl font-semibold text-gray-800 mb-6'>Send us a Message</h3>
            
            <form className='space-y-5'>
              <div>
                <label className='block text-gray-700 font-medium mb-2'>Your Name</label>
                <input 
                  type='text' 
                  placeholder='Enter your name' 
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300'
                  required
                />
              </div>

              <div>
                <label className='block text-gray-700 font-medium mb-2'>Your Email</label>
                <input 
                  type='email' 
                  placeholder='Enter your email' 
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300'
                  required
                />
              </div>

              <div>
                <label className='block text-gray-700 font-medium mb-2'>Phone Number</label>
                <input 
                  type='tel' 
                  placeholder='Enter your phone number' 
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300'
                />
              </div>

              <div>
                <label className='block text-gray-700 font-medium mb-2'>Message</label>
                <textarea 
                  rows='5' 
                  placeholder='Write your message here...' 
                  className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 resize-none'
                  required
                ></textarea>
              </div>

              <button 
                type='submit' 
                className='w-full bg-primary text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 hover:shadow-xl transform hover:scale-105 transition-all duration-300'
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
