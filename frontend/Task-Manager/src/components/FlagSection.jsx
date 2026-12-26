import React, { useContext, useEffect, useState, useCallback } from 'react'
import axiosInstance from '../utils/axiosInstance'
import { API_Paths } from '../utils/apiPaths'
import { UserContext } from '../context/userContext.jsx'
import toast from 'react-hot-toast'
import moment from 'moment'

const FlagSection = () => {
  const { user } = useContext(UserContext)
  const isAdmin = user?.role === 'admin'

  const [flags, setFlags] = useState([])
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [flaggedUser, setFlaggedUser] = useState('')
  const [type, setType] = useState('green')
  const [reason, setReason] = useState('')

  const getFlags = useCallback(async () => {
    try {
      const response = await axiosInstance.get(API_Paths.FLAGS.GET_ALL_FLAGS)
      setFlags(response.data || [])
    } catch (error) {
      console.log('Error fetching flags', error)
    }
  }, [])

  const getUsers = useCallback(async () => {
    try {
      const response = await axiosInstance.get(API_Paths.FLAGS.GET_FLAG_USERS)
      setUsers(response.data || [])
    } catch (error) {
      console.log('Error fetching users for flags', error)
    }
  }, [])

  useEffect(() => {
    getFlags()
    getUsers()
  }, [getFlags, getUsers])

  const handleSubmit = async () => {
    if (!flaggedUser) return toast.error('Please select a person')
    if (!reason.trim()) return toast.error('Reason is required')

    try {
      setSubmitting(true)
      await axiosInstance.post(API_Paths.FLAGS.ADD_FLAG, {
        flaggedUser,
        type,
        reason,
      })
      toast.success('Flag added')
      setFlaggedUser('')
      setType('green')
      setReason('')
      setShowForm(false)
      getFlags()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add flag')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (flagId) => {
    if (!window.confirm('Delete this flag?')) return
    try {
      await axiosInstance.delete(API_Paths.FLAGS.DELETE_FLAG(flagId))
      toast.success('Flag deleted')
      getFlags()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete flag')
    }
  }

  const greenCount = flags.filter((f) => f.type === 'green').length
  const redCount = flags.filter((f) => f.type === 'red').length
  const selectableUsers = users.filter((u) => u._id !== user?._id)

  return (
    <div className='w-full my-3 md:my-6'>
      <div className='card'>
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4'>
          <div className='flex items-center gap-3'>
            <h5 className='text-lg md:text-xl font-semibold'>Flags</h5>
            <span className='text-xs font-medium px-2 py-1 rounded bg-green-50 text-green-600'>
              Green: {greenCount}
            </span>
            <span className='text-xs font-medium px-2 py-1 rounded bg-red-50 text-red-600'>
              Red: {redCount}
            </span>
          </div>

          <button
            className='card-btn text-sm'
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add Flag'}
          </button>
        </div>

        {showForm && (
          <div className='border border-gray-200 rounded-lg p-4 mb-4 flex flex-col gap-3'>
            <div>
              <label className='text-xs text-gray-500'>Person</label>
              <select
                value={flaggedUser}
                onChange={(e) => setFlaggedUser(e.target.value)}
                className='w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white mt-1'
              >
                <option value=''>Select a person</option>
                {selectableUsers.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='text-xs text-gray-500'>Flag type</label>
              <div className='flex gap-2 mt-1'>
                <button
                  type='button'
                  onClick={() => setType('green')}
                  className={`px-4 py-1.5 rounded-md text-sm border ${
                    type === 'green'
                      ? 'bg-green-500 text-white border-green-500'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  Green flag
                </button>
                <button
                  type='button'
                  onClick={() => setType('red')}
                  className={`px-4 py-1.5 rounded-md text-sm border ${
                    type === 'red'
                      ? 'bg-red-500 text-white border-red-500'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  Red flag
                </button>
              </div>
            </div>

            <div>
              <label className='text-xs text-gray-500'>
                Reason (required, only admin can see it)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className='w-full border border-gray-300 rounded-md px-3 py-2 text-sm mt-1'
                placeholder='Why are you giving this flag?'
              />
            </div>

            <button
              className='card-btn text-sm w-fit'
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Submit Flag'}
            </button>
          </div>
        )}

        {flags.length === 0 ? (
          <p className='text-sm text-gray-500'>No flags yet.</p>
        ) : (
          <div className='flex flex-col gap-2'>
            {flags.map((flag) => (
              <div
                key={flag._id}
                className='flex items-start justify-between gap-3 border border-gray-100 rounded-lg px-3 py-2'
              >
                <div className='flex items-start gap-3'>
                  <span
                    className={`mt-0.5 text-xs font-medium px-2 py-1 rounded ${
                      flag.type === 'green'
                        ? 'bg-green-50 text-green-600'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {flag.type === 'green' ? 'Green' : 'Red'}
                  </span>

                  <div>
                    <p className='text-sm font-medium text-gray-800'>
                      {flag.flaggedUser?.name || 'Unknown user'}
                    </p>
                    <p className='text-xs text-gray-400'>
                      {moment(flag.createdAt).format('Do MMM YYYY')}
                      {isAdmin && flag.flaggedBy?.name
                        ? ` · by ${flag.flaggedBy.name}`
                        : ''}
                    </p>
                    {isAdmin && (
                      <p className='text-sm text-gray-600 mt-1'>
                        Reason: {flag.reason}
                      </p>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <button
                    className='text-xs text-red-500 hover:underline'
                    onClick={() => handleDelete(flag._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default FlagSection