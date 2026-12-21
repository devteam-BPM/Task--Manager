import React from 'react'

// Takes a full name like "Rahul Kumar" and returns just "Rahul"
const getFirstName = (name) => {
  if (!name) return ''
  return name.trim().split(' ')[0]
}

// const AvatarGroup = ({avatars, maxVisible = 3}) => {
//   return (
    const AvatarGroup = ({ names = [], maxVisible = 3 }) => {
  return (
    // <div className='flex items-center gap-2'>
    //   {avatars.slice(0, maxVisible).map((avatar, index) => (
    //     <img key={index} src={avatar} alt={`Avatar-${index}`} className='w-9 h-9 rounded-full border-2 border-white -ml-3 first:ml-0'/>
    //   ))}
    <div className='flex items-center gap-1 flex-wrap'>
      {names.slice(0, maxVisible).map((name, index) => (
        <span
          key={index}
          className='px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium border border-white'
        >
          {getFirstName(name)}
        </span>
      ))}

      {/* {avatars.length > maxVisible && (
        <div className='w-9 h-9 rounded-full bg-blue-50 text-sm font-medium flex items-center justify-center border-2 border-white -ml-3'>
          <span>+{avatars.length - maxVisible}</span>
        </div>
      )}
    </div>
  )
} */}{names.length > maxVisible && (
        <span className='px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium border border-white'>
          +{names.length - maxVisible}
        </span>
      )}
    </div>
  )
}


export default AvatarGroup
