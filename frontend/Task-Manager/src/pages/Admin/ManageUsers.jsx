import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import axiosInstance from '../../utils/axiosInstance'
import { API_Paths } from '../../utils/apiPaths'
import { LuFileSpreadsheet, LuSave } from 'react-icons/lu'
import UserCard from '../../components/Cards/UserCard'
import Modal from '../../components/Modal'
import DeleteAlert from '../../components/layouts/DeleteAlert'
import Input from '../../components/Inputs/Input'
import ProfilePhotoSelector from '../../components/Inputs/ProfilePhotoSelector'
import uploadImage from '../../utils/uploadImage'
import { validateEmail } from '../../utils/helper'
import toast from 'react-hot-toast'

const ManageUsers = () => {
  const [allUsers, setAllUsers] = useState([])
  const [openDeleteAlert, setOpenDeleteAlert] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState(null)
  
  // Edit User Modal State
  const [openEditModal, setOpenEditModal] = useState(false)
  const [editUserData, setEditUserData] = useState(null)
  const [editLoading, setEditLoading] = useState(false)

  const navigate = useNavigate()

  const getAllUsers = async () => {
    try {
      const response = await axiosInstance.get(API_Paths.USERS.GET_ALL_USERS)
      if(response.data?.length > 0) {
        setAllUsers(response.data)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  // Get User By ID
  const getUserById = async (userId) => {
    try {
      const response = await axiosInstance.get(API_Paths.USERS.GET_USER_BY_ID(userId))
      return response.data
    } catch (error) {
      console.error("Error fetching user:", error)
      toast.error(`Error fetching user: ${error.response?.data?.message || error.message}`)
      return null
    }
  }

  // Delete User
  const deleteUser = async () => {
    try {
      await axiosInstance.delete(API_Paths.USERS.DELETE_USER(selectedUserId))
      
      // Remove deleted user from the state
      setAllUsers(prevUsers => prevUsers.filter(user => user._id !== selectedUserId))
      
      setOpenDeleteAlert(false)
      setSelectedUserId(null)
      toast.success("User deleted successfully")
    } catch (error) {
      toast.error(`Error deleting user: ${error.response?.data?.message || error.message}`)
      console.error(`Error deleting user: ${error.response?.data?.message || error.message}`)
    }
  }

  // Handle delete user click
  const handleDeleteUser = (userId) => {
    setSelectedUserId(userId)
    setOpenDeleteAlert(true)
  }

  // Handle open edit user modal
  const handleOpenEditUser = (user) => {
    setEditUserData({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'member',
      profileImage: user.profileImageUrl || null,
    })
    setOpenEditModal(true)
  }

  // Handle save edited user
  const handleSaveEditedUser = async (e) => {
    e.preventDefault()

    if (!editUserData?.name?.trim()) {
      toast.error("Name is required")
      return
    }

    if (!validateEmail(editUserData.email)) {
      toast.error("Please enter a valid email address")
      return
    }

    setEditLoading(true)

    try {
      let finalImageUrl = editUserData.profileImage

      if (editUserData.profileImage instanceof File) {
        const uploadRes = await uploadImage(editUserData.profileImage)
        finalImageUrl = uploadRes?.imageUrl || ""
      }

      const payload = {
        name: editUserData.name.trim(),
        email: editUserData.email.trim(),
        role: editUserData.role,
        profileImageUrl: finalImageUrl,
      }

      const response = await axiosInstance.put(
        API_Paths.USERS.UPDATE_USER(editUserData._id),
        payload
      )

      // Update in local state
      setAllUsers(prev => prev.map(u => (u._id === editUserData._id ? { ...u, ...response.data } : u)))

      toast.success("Member profile updated successfully!")
      setOpenEditModal(false)
      setEditUserData(null)
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update member profile"
      toast.error(msg)
    } finally {
      setEditLoading(false)
    }
  }

  // Download user report
  const handleDownloadReport = async () => {
    try {
      const response = await axiosInstance.get(API_Paths.REPORTS.EXPORT_USERS, {
        responseType: "blob",
      })

      // Create a url for the blob
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download","user_details.xlsx")
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error downloading User details:", error)
      toast.error("Failed to download user details. Please try again.")
    }
  }

  useEffect(() => {
    getAllUsers()
    
    return () => {}
  }, [])

  return (
    <DashboardLayout activeMenu="Team Members">
      <div className='mt-5 mb-10'>
        <div className='flex md:flex-row md:items-center justify-between'>
          <h2 className='text-xl md:text-xl font-medium'>Team Members</h2>
          
          <button className='flex md:flex download-btn' onClick={handleDownloadReport}>
            <LuFileSpreadsheet className='text-lg' />
            Download Report
          </button>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6'>
          {allUsers.map((user) => (
            <UserCard 
              key={user._id} 
              userInfo={user} 
              onDelete={() => handleDeleteUser(user._id)}
              onEdit={() => handleOpenEditUser(user)}
            />
          ))}
        </div>
      </div>

      {/* Edit User Modal */}
      {openEditModal && editUserData && (
        <Modal
          isOpen={openEditModal}
          onClose={() => { setOpenEditModal(false); setEditUserData(null); }}
          title="Edit Member Profile"
        >
          <form onSubmit={handleSaveEditedUser} className='space-y-4 pt-2'>
            <ProfilePhotoSelector
              image={editUserData.profileImage}
              setImage={(img) => setEditUserData(prev => ({ ...prev, profileImage: img }))}
            />

            <Input
              value={editUserData.name}
              onChange={(e) => setEditUserData(prev => ({ ...prev, name: e.target.value }))}
              label='Full Name'
              placeholder='Enter member name'
              type='text'
            />

            <Input
              value={editUserData.email}
              onChange={(e) => setEditUserData(prev => ({ ...prev, email: e.target.value }))}
              label='Email Address'
              placeholder='member@example.com'
              type='email'
            />

            <div className='flex flex-col gap-1'>
              <label className='text-xs text-slate-700 font-medium'>Role</label>
              <select
                value={editUserData.role}
                onChange={(e) => setEditUserData(prev => ({ ...prev, role: e.target.value }))}
                className='input-box py-2.5 px-3'
              >
                <option value='member'>Member</option>
                <option value='admin'>Admin</option>
              </select>
            </div>

            <div className='flex justify-end gap-3 pt-4 border-t border-gray-100'>
              <button
                type='button'
                onClick={() => { setOpenEditModal(false); setEditUserData(null); }}
                className='px-4 py-2 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer'
              >
                Cancel
              </button>
              <button
                type='submit'
                disabled={editLoading}
                className='card-btn-fill px-5 py-2 text-xs flex items-center gap-1.5 rounded-lg'
              >
                <LuSave />
                {editLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete User Modal */}
      <Modal
        isOpen={openDeleteAlert}
        onClose={() => setOpenDeleteAlert(false)}
        title="Delete User"
      >
        <DeleteAlert
          content="Are you sure you want to delete this user? This action cannot be undone."
          onDelete={deleteUser}
          onCancel={() => setOpenDeleteAlert(false)}
        />
      </Modal>
    </DashboardLayout>
  )
}

export default ManageUsers