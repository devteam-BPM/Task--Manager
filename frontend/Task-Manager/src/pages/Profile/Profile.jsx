import React, { useState, useContext, useEffect } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { UserContext } from '../../context/userContext';
import Input from '../../components/Inputs/Input';
import ProfilePhotoSelector from '../../components/Inputs/ProfilePhotoSelector';
import { API_Paths } from '../../utils/apiPaths';
import axiosInstance from '../../utils/axiosInstance';
import uploadImage from '../../utils/uploadImage';
import { validateEmail } from '../../utils/helper';
import toast from 'react-hot-toast';
import { LuUser, LuMail, LuShield, LuSave, LuLock, LuCalendar } from 'react-icons/lu';
import moment from 'moment';

const Profile = () => {
  const { user, updateUser } = useContext(UserContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sync state with current logged-in user
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setProfileImage(user.profileImageUrl || null);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      toast.error('Name is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      toast.error('Please enter a valid email address');
      return;
    }

    if (password && password.length < 6) {
      setError('New password must be at least 6 characters');
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }

    setError('');
    setLoading(true);

    try {
      let finalImageUrl = user?.profileImageUrl || '';

      // Check if a new image file was chosen
      if (profileImage instanceof File) {
        try {
          const uploadRes = await uploadImage(profileImage);
          finalImageUrl = uploadRes?.imageUrl || '';
        } catch (uploadErr) {
          console.error('Image upload failed:', uploadErr);
          toast.error('Failed to upload new profile photo. Please try again.');
          setLoading(false);
          return;
        }
      } else if (profileImage === null) {
        // User removed image
        finalImageUrl = '';
      }

      const payload = {
        name: name.trim(),
        email: email.trim(),
        profileImageUrl: finalImageUrl,
      };

      if (password) {
        payload.password = password;
      }

      const response = await axiosInstance.put(API_Paths.AUTH.UPDATE_PROFILE, payload);

      // Update UserContext with updated user details
      updateUser(response.data);
      setPassword('');
      setConfirmPassword('');

      toast.success('Profile updated successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout activeMenu="Profile">
      <div className='max-w-4xl mx-auto mt-4 mb-12'>
        <div className='flex items-center justify-between pb-4 border-b border-gray-200/60'>
          <div>
            <h1 className='text-2xl font-semibold text-gray-900'>My Profile</h1>
            <p className='text-xs text-gray-500 mt-0.5'>
              Manage your personal information, profile photo, and security settings
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium capitalize ${
              user?.role === 'admin' 
                ? 'bg-blue-100 text-primary border border-blue-200' 
                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}>
              <LuShield className='text-sm' />
              {user?.role || 'member'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className='mt-6 space-y-6'>
          {/* Main Profile Info Card */}
          <div className='card'>
            <h3 className='text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2'>
              <LuUser className='text-primary' /> Basic Information
            </h3>

            {/* Profile Photo Upload */}
            <div className='flex flex-col items-center justify-center pt-2 pb-4'>
              <ProfilePhotoSelector image={profileImage} setImage={setProfileImage} />
              <p className='text-xs text-gray-400 -mt-3'>
                Click to upload a new avatar (PNG, JPG)
              </p>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-4'>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                label='Full Name'
                placeholder='Enter your full name'
                type='text'
              />

              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                label='Email Address'
                placeholder='you@example.com'
                type='email'
              />
            </div>

            {user?.createdAt && (
              <div className='mt-3 flex items-center gap-1.5 text-xs text-gray-400'>
                <LuCalendar />
                <span>Member since {moment(user.createdAt).format('MMMM Do, YYYY')}</span>
              </div>
            )}
          </div>

          {/* Change Password Card (Optional) */}
          <div className='card'>
            <h3 className='text-sm font-semibold text-gray-800 mb-1 flex items-center gap-2'>
              <LuLock className='text-primary' /> Change Password
            </h3>
            <p className='text-xs text-gray-500 mb-4'>
              Leave these fields blank if you do not wish to update your password
            </p>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                label='New Password'
                placeholder='Min 6 characters'
                type='password'
              />

              <Input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                label='Confirm New Password'
                placeholder='Repeat new password'
                type='password'
              />
            </div>
          </div>

          {error && (
            <div className='p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs'>
              {error}
            </div>
          )}

          {/* Submit Action */}
          <div className='flex justify-end gap-3 pt-2'>
            <button
              type='submit'
              disabled={loading}
              className='card-btn-fill px-6 py-2.5 text-sm flex items-center gap-2 rounded-lg'
            >
              <LuSave className='text-base' />
              {loading ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
