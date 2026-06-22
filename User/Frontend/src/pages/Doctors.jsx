import React, { useMemo, useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useContext } from 'react'
import { AppContext } from '../context/Context.jsx'


const Doctors = () => {
  const { speciality } = useParams();
  const { doctors, loading } = useContext(AppContext);
  const [filterDoc, SetFilterDoc] = useState([]);
  const navigate = useNavigate()

  const specialties = useMemo(() => {
    const unique = new Set(doctors.map((doc) => doc.speciality).filter(Boolean))
    return Array.from(unique)
  }, [doctors])

  const applyFilter = () => {
    if (speciality) {
      SetFilterDoc(doctors.filter((doc) => (doc.speciality || '').toLowerCase() === speciality.toLowerCase()));
    } else {
      SetFilterDoc(doctors);
    }
  }

  useEffect(() => {
    applyFilter();
  }, [doctors, speciality])

  return (
    <div>
      <p className='text-gray-600'>Browse through the doctors specialist</p>
      <div className='flex flex-col sm:flex-row item-start gap-5 mt-5'>
        <div className='flex flex-col gap-4 text-sm text-gray-600'>
          <p
            onClick={() => navigate('/doctors')}
            className={`w-[94vw] sm:w-auto px-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${!speciality ? 'bg-indigo-100 text-black' : ''}`}
          >
            All
          </p>
          {specialties.map((item) => (
            <p
              key={item}
              onClick={() => speciality === item ? navigate('/doctors') : navigate(`/doctors/${item}`)}
              className={`w-[94vw] sm:w-auto px-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${speciality === item ? 'bg-indigo-100 text-black' : ''}`}
            >
              {item}
            </p>
          ))}
        </div>
        
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
          {loading ? <p className='text-sm text-gray-500'>Loading doctors...</p> : null}
          {
            filterDoc.map((doc, index) => (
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
            ))
          }

        </div>
      </div>
    </div>
  )
}

export default Doctors
