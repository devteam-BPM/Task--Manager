import React, { useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import SelectDropdown from '../../components/Inputs/SelectDropdown'
import toast from 'react-hot-toast'

const SocialsData = () => {
  const [socialData, setSocialData] = useState({
    month: "",
    week: "",
    startDate: "",
    endDate: "",
    posts: []
  });

  const [newPost, setNewPost] = useState({
    postName: "",
    postDate: "",
    company: "",
    platform: "",
    contentPostedBy: "",
    contentFormat: "",
    totalLikes: "",
    comments: "",
    views: ""
  });

  const [showAddPost, setShowAddPost] = useState(false);

  // Dropdown options
  const MONTH_OPTIONS = [
    { label: "January", value: "January" },
    { label: "February", value: "February" },
    { label: "March", value: "March" },
    { label: "April", value: "April" },
    { label: "May", value: "May" },
    { label: "June", value: "June" },
    { label: "July", value: "July" },
    { label: "August", value: "August" },
    { label: "September", value: "September" },
    { label: "October", value: "October" },
    { label: "November", value: "November" },
    { label: "December", value: "December" },
  ];

  const WEEK_OPTIONS = [
    { label: "Week 1", value: "Week 1" },
    { label: "Week 2", value: "Week 2" },
    { label: "Week 3", value: "Week 3" },
    { label: "Week 4", value: "Week 4" }
  ];

  const COMPANY_OPTIONS = [
    { label: "Hemali", value: "Hemali" },
    { label: "BPM", value: "BPM" },
    { label: "Graybrain", value: "Graybrain" },
    { label: "Graybrainer", value: "Graybrainer" },
    { label: "SKIDS School", value: "SKIDS School" },
    { label: "SKIDS Clinic", value: "SKIDS Clinic" }
  ];

  const PLATFORM_OPTIONS = [
    { label: "Facebook", value: "Facebook" },
    { label: "Instagram", value: "Instagram" },
    { label: "Twitter", value: "Twitter" },
    { label: "LinkedIn", value: "LinkedIn" }
  ];

    const CREATOR_OPTIONS = [
    { label: "Pratichi", value: "Pratichi" },
    { label: "Mansi", value: "Mansi" },
    { label: "Krithika", value: "Krithika" },
  ];

  const CONTENT_FORMAT_OPTIONS = [
    { label: "Static", value: "Static" },
    { label: "Article", value: "Article" },
    { label: "Carousel", value: "Carousel" },
    { label: "Story", value: "Story" },
    { label: "Reel", value: "Reel" }
  ];

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleValueChange = (key, value) => {
    setSocialData((prevData) => ({...prevData, [key]: value}))
  };

  const handleNewPostChange = (key, value) => {
    setNewPost((prevData) => ({...prevData, [key]: value}))
  };

  const addPost = () => {
    if (!newPost.postName.trim()) {
      setError("Post name is required to add a post.");
      return;
    }
    if (!newPost.company) {
      setError("Company is required to add a post.");
      return;
    }
    if (!newPost.platform) {
      setError("Platform is required to add a post.");
      return;
    }
    if (!newPost.contentPostedBy.trim()) {
      setError("Content posted by is required to add a post.");
      return;
    }
    if (!newPost.contentFormat) {
      setError("Content format is required to add a post.");
      return;
    }

    const postToAdd = {
      id: Date.now(),
      ...newPost
    };

    setSocialData(prevData => ({
      ...prevData,
      posts: [...prevData.posts, postToAdd]
    }));

    // Reset new post form
    setNewPost({
      postName: "",
      postDate: "",
      company: "",
      platform: "",
      contentPostedBy: "",
      contentFormat: "",
      totalLikes: "",
      comments: "",
      views: ""
    });
    
    setShowAddPost(false);
    setError("");
  };

  const removePost = (postId) => {
    setSocialData(prevData => ({
      ...prevData,
      posts: prevData.posts.filter(post => post.id !== postId)
    }));
  };

  const clearData = () => {
    setSocialData({
      month: "",
      week: "",
      startDate: "",
      endDate: "",
      posts: []
    });
    setNewPost({
      postName: "",
      postDate: "",
      company: "",
      platform: "",
      contentPostedBy: "",
      contentFormat: "",
      totalLikes: "",
      comments: "",
      views: ""
    });
    setShowAddPost(false);
  };

  const handleSubmit = async () => {
    setError("");
    
    // Input validation
    if (!socialData.month) {
      setError("Month selection is required.");
      return;
    }
    if (!socialData.week) {
      setError("Week selection is required.");
      return;
    }
    if (!socialData.startDate) {
      setError("Start date is required.");
      return;
    }
    if (!socialData.endDate) {
      setError("End date is required.");
      return;
    }
    if (socialData.posts.length === 0) {
      setError("Add at least one post.");
      return;
    }

    // Validate date range
    if (new Date(socialData.startDate) > new Date(socialData.endDate)) {
      setError("Start date cannot be later than end date.");
      return;
    }

    setLoading(true);
    
    try {
      // Replace this with your actual API call
      console.log("Social Data to submit:", socialData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success("Social media data saved successfully");
      clearData();
      
    } catch (error) {
      setError(error.response?.data?.message || "Error saving social media data");
      toast.error(error.response?.data?.message || "Error saving social media data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout activeMenu="Social Media Data">
      <div className='mt-5'>
        <div className='grid grid-cols-1 md:grid-cols-4 mt-4'>
          <div className='form-card col-span-3'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl md:text-xl font-medium'>
                Add Social Media Data
              </h2>
            </div>

            {/* Month and Week */}
            <div className='grid grid-cols-12 gap-4 mt-4'>
              <div className='col-span-12 md:col-span-6'>
                <label className='text-xs font-medium text-slate-600'>
                  Month
                </label>
                <SelectDropdown
                  options={MONTH_OPTIONS}
                  value={socialData.month}
                  onChange={(value) => handleValueChange("month", value)}
                  placeholder="Select Month"
                />
              </div>

              <div className='col-span-12 md:col-span-6'>
                <label className="text-xs font-medium text-slate-600">
                  Week
                </label>
                <SelectDropdown
                  options={WEEK_OPTIONS}
                  value={socialData.week}
                  onChange={(value) => handleValueChange("week", value)}
                  placeholder="Select Week"
                />
              </div>
            </div>

            {/* Date Range */}
            <div className='grid grid-cols-12 gap-4 mt-3'>
              <div className='col-span-12 md:col-span-6'>
                <label className="text-xs font-medium text-slate-600">
                  Start Date
                </label>
                <input 
                  placeholder='Select start date'
                  className='form-input' 
                  value={socialData.startDate}
                  onChange={(e) => handleValueChange("startDate", e.target.value)}
                  type="date"
                />
              </div>

              <div className='col-span-12 md:col-span-6'>
                <label className="text-xs font-medium text-slate-600">
                  End Date
                </label>
                <input 
                  placeholder='Select end date'
                  className='form-input' 
                  value={socialData.endDate}
                  onChange={(e) => handleValueChange("endDate", e.target.value)}
                  type="date"
                />
              </div>
            </div>

            {/* Post Details */}
            <div className='mt-4'>
              <div className='flex items-center justify-between mb-3'>
                <label className='text-sm font-medium text-slate-700'>
                  Posts ({socialData.posts.length})
                </label>
                <button
                  type="button"
                  className='text-xs font-medium text-blue-600 bg-blue-50 rounded px-3 py-1.5 border border-blue-200 hover:border-blue-300 cursor-pointer'
                  onClick={() => setShowAddPost(true)}
                >
                  + Add Post
                </button>
              </div>

              {/* Existing Posts List */}
              {socialData.posts.length > 0 && (
                <div className='space-y-3 mb-4'>
                  {socialData.posts.map((post, index) => (
                    <div key={post.id} className='bg-gray-50 rounded-lg p-4 border'>
                      <div className='flex items-start justify-between mb-3'>
                        <div className='flex-1'>
                          <h4 className='text-sm font-medium text-slate-800'>{post.postName}</h4>
                          <div className='text-xs text-slate-600 mt-1'>
                            {post.platform} • {post.company} • by {post.contentPostedBy}
                            {post.postDate && <span> • {new Date(post.postDate).toLocaleDateString()}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => removePost(post.id)}
                          className='text-red-500 hover:text-red-700 text-sm'
                        >
                          ✕
                        </button>
                      </div>
                      
                      <div className='grid grid-cols-2 md:grid-cols-4 gap-2 text-xs'>
                        <div>
                          <span className='font-medium text-slate-600'>Format:</span>
                          <div className='text-slate-800'>{post.contentFormat}</div>
                        </div>
                        <div>
                          <span className='font-medium text-slate-600'>Likes:</span>
                          <div className='text-slate-800'>{post.totalLikes || 'N/A'}</div>
                        </div>
                        <div>
                          <span className='font-medium text-slate-600'>Comments:</span>
                          <div className='text-slate-800'>{post.comments || 'N/A'}</div>
                        </div>
                        <div>
                          <span className='font-medium text-slate-600'>Views:</span>
                          <div className='text-slate-800'>{post.views || 'N/A'}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Post Form */}
              {showAddPost && (
                <div className='bg-blue-50 rounded-lg p-4 border border-blue-200 mb-4'>
                  <div className='flex items-center justify-between mb-3'>
                    <h4 className='text-sm font-medium text-slate-800'>Add New Post</h4>
                    <button
                      onClick={() => {
                        setShowAddPost(false);
                        setNewPost({
                          postName: "",
                          postDate: "",
                          company: "",
                          platform: "",
                          contentPostedBy: "",
                          contentFormat: "",
                          totalLikes: "",
                          comments: "",
                          views: ""
                        });
                      }}
                      className='text-slate-500 hover:text-slate-700 text-sm'
                    >
                      ✕
                    </button>
                  </div>

                  <div className='space-y-3'>
                    {/* Post Name and Date */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                      <div>
                        <label className='text-xs font-medium text-slate-600'>Post Name *</label>
                        <input 
                          placeholder='Enter post name'
                          className='form-input'
                          type="text" 
                          value={newPost.postName}
                          onChange={(e) => handleNewPostChange("postName", e.target.value)}
                        />
                      </div>

                      <div>
                        <label className='text-xs font-medium text-slate-600'>Post Date</label>
                        <input 
                          placeholder='Select post date'
                          className='form-input'
                          type="date" 
                          value={newPost.postDate}
                          onChange={(e) => handleNewPostChange("postDate", e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Company and Platform */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                      <div>
                        <label className="text-xs font-medium text-slate-600">Company *</label>
                        <SelectDropdown
                          options={COMPANY_OPTIONS}
                          value={newPost.company}
                          onChange={(value) => handleNewPostChange("company", value)}
                          placeholder="Select Company"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-slate-600">Platform *</label>
                        <SelectDropdown
                          options={PLATFORM_OPTIONS}
                          value={newPost.platform}
                          onChange={(value) => handleNewPostChange("platform", value)}
                          placeholder="Select Platform"
                        />
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                      <div>
                        <label className='text-xs font-medium text-slate-600'>Content Posted By *</label>
                        <SelectDropdown
                          options={CREATOR_OPTIONS}
                          value={newPost.contentPostedBy}
                          onChange={(value) => handleNewPostChange("contentPostedBy", value)}
                          placeholder="Select Content Posted By"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-slate-600">Content Format *</label>
                        <SelectDropdown
                          options={CONTENT_FORMAT_OPTIONS}
                          value={newPost.contentFormat}
                          onChange={(value) => handleNewPostChange("contentFormat", value)}
                          placeholder="Select Content Format"
                        />
                      </div>
                    </div>

                    {/* Analytics */}
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
                      <div>
                        <label className='text-xs font-medium text-slate-600'>Total Likes</label>
                        <input 
                          placeholder='Enter total likes'
                          className='form-input'
                          type="number" 
                          min="0"
                          value={newPost.totalLikes}
                          onChange={(e) => handleNewPostChange("totalLikes", e.target.value)}
                        />
                      </div>

                      <div>
                        <label className='text-xs font-medium text-slate-600'>Comments</label>
                        <input 
                          placeholder='Enter total comments'
                          className='form-input'
                          type="number" 
                          min="0"
                          value={newPost.comments}
                          onChange={(e) => handleNewPostChange("comments", e.target.value)}
                        />
                      </div>

                      <div>
                        <label className='text-xs font-medium text-slate-600'>Views</label>
                        <input 
                          placeholder='Enter total views'
                          className='form-input'
                          type="number" 
                          min="0"
                          value={newPost.views}
                          onChange={(e) => handleNewPostChange("views", e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Add Button */}
                    <div className='flex justify-end pt-2'>
                      <button
                        type="button"
                        onClick={addPost}
                        className='text-xs font-medium text-white bg-blue-600 rounded px-4 py-2 hover:bg-blue-700 cursor-pointer'
                      >
                        Add Post
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {socialData.posts.length === 0 && !showAddPost && (
                <div className='text-center py-8 text-slate-500 border-2 border-dashed border-slate-200 rounded-lg'>
                  <p className='text-sm'>No posts added yet</p>
                  <p className='text-xs mt-1'>Click "Add Post" to get started</p>
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <p className='text-xs font-medium text-red-500 mt-5'>{error}</p>
            )}

            {/* Submit Button */}
            <div className='flex justify-end mt-7'>
              <button
                className='add-btn'
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "SAVING..." : "SAVE DATA"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default SocialsData