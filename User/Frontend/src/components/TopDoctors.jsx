import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/Context.jsx'
import { assets } from '../assets/assets.js'

const TopDoctors = () => {
    const navigate = useNavigate();
    const { doctors, loading } = useContext(AppContext);

    if (loading) {
        return (
            <div className='flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10'>
                <h1 className='text-3xl font-medium'>Top Doctors</h1>
                <p className='text-center text-sm'>Loading doctors...</p>
            </div>
        );
    }

    return (
        <div className='flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10'>
            <h1 className='text-3xl font-medium'>Top Doctors</h1>
            <p className='sm:w-1/3 text-center text-sm'>Simply browse through our extensive list of trusted doctors.</p>
            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-5 px-3 sm:px-0'>
                {doctors.slice(0, 10).map((doc, index) => (
                    <div onClick={() => navigate(`/appointment/${doc._id}`)} key={index} className='bg-white border border-blue-100 rounded-xl overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-2.5 transition-all duration-500'>
                        <div className='p-4'>
                            <div className='flex items-center gap-2 text-sm text-green-500 mb-2'>
                                <p className='w-2 h-2 bg-green-500 rounded-full'></p>
                                <p>Available</p>
                            </div>
                            <p className='text-lg font-semibold text-gray-900 mb-1'>{doc.name}</p>
                            <p className='text-sm text-gray-600 mb-3'>{doc.speciality || 'General'}</p>
                            <p className='text-sm text-primary font-medium'>Fee: {doc.fees ? `$${doc.fees}` : 'See available gigs'}</p>
                        </div>
                    </div>
                ))}
            </div>
            <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className='mt-6 px-12 py-3 rounded-full border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all duration-300'>
                View More
            </button>
        </div>
    )
}

export default TopDoctors
