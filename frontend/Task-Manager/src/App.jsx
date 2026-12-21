import React, { useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom'

import Login from './pages/Auth/Login'
import SignUp from './pages/Auth/SignUp'
import ForgotPassword from './pages/Auth/ForgotPassword'
import Profile from './pages/Profile/Profile'

import Dashboard from './pages/Admin/Dashboard'
import CreateTask from './pages/Admin/CreateTask'
import ManageUsers from './pages/Admin/ManageUsers'
import ManageTasks from './pages/Admin/ManageTasks'
import ViewTaskDetail from './pages/Admin/ViewTaskDetail'
import Analytics from './pages/Admin/Analytics'
import SocialsData from './pages/Admin/SocialsData'
import ManageSocials from './pages/Admin/ManageSocials'

import UserDashboard from './pages/User/UserDashboard'
import MyTasks from './pages/User/MyTasks'
import ViewTaskDetails from './pages/User/ViewTaskDetails'
import CreateTasks from './pages/User/CreateTasks'

import PrivateRoute from './routes/PrivateRoute'
import UserProvider, { UserContext } from './context/userContext'
import { Toaster } from 'react-hot-toast'




const App = () => {
  return (
    <UserProvider>
      <div>
        <Router>
          <Routes>
            <Route path='/login' element={<Login />} />
            <Route path='/signup' element={<SignUp />} />
            <Route path='/forgot-password' element={<ForgotPassword />} />

            {/* Admin Routes */}
            <Route element= {<PrivateRoute allowedRoles={['admin']}/>}>
              <Route path='/admin/dashboard' element={<Dashboard />} />
              <Route path='/admin/tasks' element={<ManageTasks />} />
              <Route path='/admin/users' element={<ManageUsers />} />
              <Route path='/admin/create-task' element={<CreateTask />} />
              <Route path='/admin/task-details/:id' element={<ViewTaskDetail />} />
              <Route path='/admin/analytics' element={<Analytics />} />
              <Route path='/admin/socials' element={<SocialsData />} />
              <Route path='/admin/View-socials' element={<ManageSocials />} />
              <Route path='/admin/profile' element={<Profile />} />
            </Route>

            {/* User Routes */}
            <Route element= {<PrivateRoute allowedRoles={['user']}/>}>
              <Route path='/user/dashboard' element={<UserDashboard />} />
              <Route path='/user/tasks' element={<MyTasks />} />
              <Route path='/user/create-task' element={<CreateTasks/>} />
              <Route path='/user/task-details/:id' element={<ViewTaskDetails />} />
              <Route path='/user/profile' element={<Profile />} />
            </Route>

            {/* Default Route */}
            <Route path='/' element={<Root />} />
          </Routes>
        </Router>
      </div>

      <Toaster
        toastOptions={{
          className: "",
          style: {
            fontSize: "13px",
          },
        }}
        />
    </UserProvider>
  );
};

export default App


const Root = () => {
  const {user, loading} = useContext(UserContext);

  if(loading) {
    return <Outlet />
  }

  if(!user) {
    return <Navigate to='/login' />
  }

  return user.role === 'admin' ? <Navigate to='/admin/dashboard' /> : <Navigate to='/user/dashboard' />
};