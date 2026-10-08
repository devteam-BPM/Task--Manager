import React, { useEffect, useContext, useState } from 'react'
import { UserContext } from '../../context/userContext'
import { useNavigate } from 'react-router-dom';
import { SIDE_MENU_DATA, SIDE_MENU_USER_DATA } from '../../utils/data';

const SideMenu = ({ activeMenu }) => {
    const { user, clearUser } = useContext(UserContext);
    const [sideMenuData, setSideMenuData] = useState([]);

    const navigate = useNavigate();

    const handleClick = (route) => {
        if (route === "logout") {
            handleLogout();
            return;
        }
        navigate(route);
    }

    const handleLogout = () => {
        localStorage.clear();
        clearUser();
        navigate("/login");
    }

    useEffect(() => {
        if (user) {
            setSideMenuData(user?.role === "admin" ? SIDE_MENU_DATA : SIDE_MENU_USER_DATA);
        }
        return () => {};
    }, [user])

    return (
        <div className='w-64 h-[calc(100vh-61px)] bg-white border-r border-gray-200/50 sticky top-[61px] z-20'>
            <div className='flex flex-col items-center justify-center mb-6 pt-5 px-4'>
                <div 
                    onClick={() => navigate(user?.role === "admin" ? "/admin/profile" : "/user/profile")}
                    className='relative cursor-pointer group'
                    title="Click to edit profile"
                >
                    {user?.profileImageUrl ? (
                        <img
                            src={user?.profileImageUrl}
                            alt="Profile"
                            className='w-20 h-20 rounded-full object-cover border-2 border-blue-100 group-hover:border-primary transition-all shadow-sm'
                        />
                    ) : (
                        <div className='w-20 h-20 rounded-full bg-blue-100/70 border-2 border-blue-200 flex items-center justify-center text-primary text-2xl font-semibold group-hover:border-primary transition-all shadow-sm'>
                            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                        </div>
                    )}
                    <span className='absolute bottom-0 right-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs shadow group-hover:scale-110 transition-transform'>
                        ✎
                    </span>
                </div>

                {user?.role === "admin" && (
                    <div className='text-[10px] font-medium text-white bg-primary px-3 py-0.5 rounded-full mt-2'>
                        Admin
                    </div>
                )}

                <h5 className='text-gray-950 font-medium leading-6 mt-2 text-center truncate max-w-[200px]'>
                    {user?.name || ""}
                </h5>

                <p className='text-[12px] text-gray-500 text-center truncate max-w-[200px]'>
                    {user?.email || ""}
                </p>

                <button
                    onClick={() => navigate(user?.role === "admin" ? "/admin/profile" : "/user/profile")}
                    className='text-[11px] font-medium text-primary hover:text-blue-700 hover:underline mt-1 cursor-pointer'
                >
                    Edit Profile
                </button>
            </div>

            <div className='px-2'>
                {sideMenuData.map((item, index) => (
                    <button
                        key={`menu_${index}`}
                        className={`w-full flex items-center gap-4 text-[15px] ${activeMenu == item.label 
                            ? "text-primary bg-gradient-to-r from-blue-50/40 to-blue-100/50 border-r-4 border-primary"
                            : "text-gray-600 hover:text-primary hover:bg-gray-50"
                        } py-3 px-6 mb-1 cursor-pointer rounded-l-lg transition-all duration-200`}
                        onClick={() => handleClick(item.path)}
                    >
                        <item.icon className='text-xl' />
                        {item.label}
                    </button>
                ))}
            </div>
        </div>
    )
}

export default SideMenu