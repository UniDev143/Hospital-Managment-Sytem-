import React, { useState, useContext, useEffect } from 'react'
import { AppContext } from '../context/Context'
import { toast } from 'react-toastify'

const MYProfile = () => {
  const { userData, updateUserData, getUserData } = useContext(AppContext)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    address: '',
    image: ''
  })

  useEffect(() => {
    if (userData) {
      setFormData({
        username: userData.username || '',
        email: userData.email || '',
        phone: userData.phone || '00000000000',
        address: userData.address || '',
        image: userData.image || 'https://www.shutterstock.com/image-vector/user-profile-icon-vector-avatar-600nw-2558760599.jpg'
      })
    }
  }, [userData])

  const handleEditClick = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    const result = await updateUserData(formData)
    if (result.success) {
      toast.success(result.message || 'Profile updated successfully')
      setIsEditing(false)
      await getUserData()
    } else {
      toast.error(result.message || 'Failed to update profile')
    }
  }

  const handleCancel = () => {
    if (userData) {
      setFormData({
        username: userData.username || '',
        email: userData.email || '',
        phone: userData.phone || '00000000000',
        address: userData.address || '',
        image: userData.image || 'https://www.shutterstock.com/image-vector/user-profile-icon-vector-avatar-600nw-2558760599.jpg'
      })
    }
    setIsEditing(false)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        
        {/* Profile Picture Section */}
        <div className="flex flex-col items-center mb-8 relative">
          <div className="relative group">
            <img
              src={formData.image}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-blue-500"
            />
            {!isEditing && (
              <button
                onClick={handleEditClick}
                className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 shadow-lg transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
          </div>
          <h2 className="mt-4 text-2xl font-bold text-gray-900">My Profile</h2>
        </div>

        {/* Contact Information Section */}
        <div className="space-y-6">
          {/* Username */}
          <div className="border-b pb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
            {isEditing ? (
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-600">{formData.username}</p>
            )}
          </div>

          {/* Email */}
          <div className="border-b pb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            {isEditing ? (
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-600">{formData.email}</p>
            )}
          </div>

          {/* Phone */}
          <div className="border-b pb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                maxLength="11"
                placeholder="00000000000"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-600">{formData.phone}</p>
            )}
          </div>

          {/* Address */}
          <div className="border-b pb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
            {isEditing ? (
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="3"
              />
            ) : (
              <p className="text-gray-600">{formData.address || 'Not provided'}</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-end gap-4">
          {!isEditing ? (
            <button
              onClick={handleEditClick}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={handleCancel}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-6 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg transition"
              >
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default MYProfile
