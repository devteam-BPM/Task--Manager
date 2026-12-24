import React from 'react'

const AvatarGroup = ({ avatars = [], names = [], maxVisible = 3 }) => {
  const validNames = names
    .filter((name) => typeof name === 'string' && name.trim())
    .map((name) => name.trim())

  if (validNames.length > 0) {
    return (
      <div className='flex items-center gap-1 flex-wrap'>
        {validNames.slice(0, maxVisible).map((name, index) => (
          <span
            key={`${name}-${index}`}
            className='px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium border border-white'
          >
            {name}
          </span>
        ))}

        {validNames.length > maxVisible && (
          <span className='px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium border border-white'>
            +{validNames.length - maxVisible}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className='flex items-center gap-2'>
      {avatars.slice(0, maxVisible).map((avatar, index) => (
        <img key={index} src={avatar} alt={`Avatar-${index}`} className='w-9 h-9 rounded-full border-2 border-white -ml-3 first:ml-0'/>
      ))}

      {avatars.length > maxVisible && (
        <div className='w-9 h-9 rounded-full bg-blue-50 text-sm font-medium flex items-center justify-center border-2 border-white -ml-3'>
          <span>+{avatars.length - maxVisible}</span>
        </div>
      )}
    </div>
  )
}

export default AvatarGroup
