import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import { useNavigate, useLocation } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { API_Paths } from '../../utils/apiPaths';
import { LuFileSpreadsheet } from 'react-icons/lu';
import TaskStatusTabs from '../../components/TaskStatusTabs';
import PersonFilter from '../../components/PersonFilter';
import DateFilter from '../../components/DateFilter';
import TaskCard from '../../components/Cards/TaskCard';
import {
  formatDateFilterLabel,
  getAvailableYears,
  getDefaultDateFilter,
  isDefaultDateFilter,
  matchesDateFilter,
} from '../../utils/dateFilter';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import DeleteAlert from '../../components/layouts/DeleteAlert';

const ManageTasks = () => {

  const [allTasks, setAllTasks] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedPerson, setSelectedPerson] = useState("All");
  const [dateFilter, setDateFilter] = useState(getDefaultDateFilter);
  
  // States for delete confirmation
  const [openDeleteAlert, setOpenDeleteAlert] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const getAllTasks = async () => {
    try {
      const response = await axiosInstance.get(API_Paths.TASKS.GET_ALL_TASKS);
      setAllTasks(response.data?.tasks?.length > 0 ? response.data.tasks : []);
    } catch (error) {
      console.log("Error fetching tasks:", error);
    }
  };

  // Original click handler (you can remove this if not needed anymore)
  const handleClick = (taskData) => {
    navigate(`/admin/create-task`, {state: {taskId: taskData._id}});
  };

  // Kebab menu action handlers
  const handleEditTask = (taskData) => {
    navigate(`/admin/create-task`, {state: {taskId: taskData._id}});
  };

  const handleViewTask = (taskData) => {
    navigate(`/admin/task-details/${taskData._id}`);
  };

  const handleDuplicateTask = async (taskData) => {
    try {
      console.log("Original task data:", taskData); // Debug log
      
      // Extract assignedTo IDs properly - handle both populated and unpopulated cases
      let assignedToIds = [];
      if (taskData.assignedTo && Array.isArray(taskData.assignedTo)) {
        assignedToIds = taskData.assignedTo.map(user => {
          // If user is already an ID (string), return it
          if (typeof user === 'string') {
            return user;
          }
          // If user is an object with _id, extract the _id
          if (user && user._id) {
            return user._id;
          }
          // Fallback
          return user;
        }).filter(id => id); // Remove any undefined/null values
      }

      // Process todoChecklist properly
      const processedTodoList = taskData.todoChecklist?.map(todo => {
        // Handle assignedTo in todo items
        let todoAssignedTo = null;
        if (todo.assignedTo) {
          if (typeof todo.assignedTo === 'string') {
            todoAssignedTo = todo.assignedTo;
          } else if (todo.assignedTo._id) {
            todoAssignedTo = todo.assignedTo._id;
          }
        }

        return {
          title: todo.title,
          assignedTo: todoAssignedTo,
          completed: false // Reset completion status
        };
      }) || [];

      // Create a copy of the task data
      const duplicateTaskData = {
        title: `${taskData.title} (Copy)`,
        description: taskData.description,
        projectName: taskData.projectName,
        priority: taskData.priority,
        domain: taskData.domain,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Set due date 7 days from now
        assignedTo: assignedToIds, // Use properly extracted IDs
        todoChecklist: processedTodoList,
        attachments: taskData.attachments || [] // Copy attachments if you want them
      };

      console.log("Duplicate task data being sent:", duplicateTaskData); // Debug log

      const response = await axiosInstance.post(API_Paths.TASKS.CREATE_TASK, duplicateTaskData);
      
      if (response.data) {
        toast.success("Task duplicated successfully");
        getAllTasks(); // Refresh the task list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error duplicating task");
      console.error("Error duplicating task:", error);
      console.error("Full error response:", error.response); // Debug log
    }
  };

  const handleDeleteTask = (taskData) => {
    setTaskToDelete(taskData);
    setOpenDeleteAlert(true);
  };

  // Create a dedicated close handler
  const handleCloseDeleteModal = () => {
    setOpenDeleteAlert(false);
    setTaskToDelete(null);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;

    try {
      await axiosInstance.delete(API_Paths.TASKS.DELETE_TASK(taskToDelete._id));
      toast.success("Task deleted successfully");
      handleCloseDeleteModal(); // Use the dedicated close handler
      getAllTasks(); // Refresh the task list
    } catch (error) {
      toast.error(`Error deleting task: ${error.response?.data?.message || error.message}`);
      console.error("Error deleting task:", error);
    }
  };

  // download task report 
  const handleDownloadReport = async () => {
    try {
      const response = await axiosInstance.get(API_Paths.REPORTS.EXPORT_TASKS, {
        responseType: "blob",
      });

      // Create a URL for the blob
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download","task_details.xlsx")
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error downloading Task details:", error)
      toast.error("Failed to download Task details. Please try again.")
    }
  };

  useEffect(() => {
    getAllTasks();

    // Refresh tasks periodically
    const intervalId = setInterval(() => {
      getAllTasks();
    }, 30000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  // Handle refresh when coming back from edit page
  useEffect(() => {
    if (location.state?.refresh) {
      getAllTasks();
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Available years for the month/year dropdowns.
  const availableYears = getAvailableYears(allTasks, dateFilter.year);

  // Build a sorted list of unique assigned people across all tasks.
  const peopleMap = new Map();
  allTasks.forEach((task) => {
    task.assignedTo?.forEach((user) => {
      if (user?._id && user?.name && !peopleMap.has(user._id)) {
        peopleMap.set(user._id, { _id: user._id, name: user.name });
      }
    });
  });
  const peopleOptions = Array.from(peopleMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  // Filter by creation date first, then selected person, so status counts reflect both.
  const dateFilteredTasks = allTasks.filter((task) =>
    matchesDateFilter(task.createdAt, dateFilter)
  );

  const personFilteredTasks = dateFilteredTasks.filter(
    (task) =>
      selectedPerson === "All" ||
      task.assignedTo?.some((user) => user?._id === selectedPerson)
  );

  const isAnyFilterActive =
    selectedPerson !== "All" ||
    filterStatus !== "All" ||
    !isDefaultDateFilter(dateFilter);

  const tabs = [
    { label: "All", count: personFilteredTasks.length },
    {
      label: "Pending",
      count: personFilteredTasks.filter((t) => t.status === "Pending").length,
    },
    {
      label: "In Progress",
      count: personFilteredTasks.filter((t) => t.status === "In Progress").length,
    },
    {
      label: "Completed",
      count: personFilteredTasks.filter((t) => t.status === "Completed").length,
    },
  ];

  // Then filter by active status tab and sort newest first.
  const visibleTasks = personFilteredTasks
    .filter((task) => filterStatus === "All" || task.status === filterStatus)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <DashboardLayout activeMenu="Manage Tasks">
        <div className='my-5'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-xl md:text-2xl font-medium text-gray-900'>My Tasks</h2>

            <button 
              className='flex download-btn shrink-0'
              onClick={handleDownloadReport}
            >
              <LuFileSpreadsheet className='text-lg' />
              <span className='hidden sm:inline'>Download Report</span>
              <span className='sm:hidden'>Export</span>
            </button>
          </div>

          {allTasks.length > 0 && (
            <div className='mt-4 bg-white border border-gray-200/70 shadow-sm shadow-gray-100 rounded-xl px-3 sm:px-4 py-2.5 flex flex-col gap-2.5'>
              <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
                <TaskStatusTabs
                  tabs={tabs}
                  activeTab={filterStatus}
                  setActiveTab={setFilterStatus}
                />

                <PersonFilter
                  id="admin-person-filter"
                  options={peopleOptions}
                  value={selectedPerson}
                  onChange={setSelectedPerson}
                />
              </div>

              <DateFilter
                idPrefix="admin-date-filter"
                value={dateFilter}
                onChange={setDateFilter}
                years={availableYears}
              />
            </div>
          )}

          {visibleTasks.length > 0 ? (
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4'>
              {visibleTasks.map((item) => (
              <TaskCard
                key = {item._id}
                title = {item.title}
                description = {item.description}
                priority = {item.priority}
                projectName = {item.projectName}
                domain = {item.domain}
                status = {item.status}
                progress = {item.progress}
                createdAt = {item.createdAt}
                dueDate = {item.dueDate}
                assignedTo = {item.assignedTo?.map((user) => user?.name).filter(Boolean)}
                attachmentCount = {item.attachments?.length || 0}
                completedTodoCount = {item.completedTodoCount || 0}
                todoChecklist = {item.todoChecklist || []}
                taskData = {item} // Pass the entire task object
                // Kebab menu action handlers
                onEdit = {handleEditTask}
                onView = {handleViewTask}
                onDuplicate = {handleDuplicateTask}
                onDelete = {handleDeleteTask}
                // Keep original handlers if you still need them
                onClick = {() => {
                  handleClick(item);
                }}
                onContextMenu = {(e) => {
                  e.preventDefault(); // Prevent browser context menu
                  navigate(`/admin/task-details/${item._id}`); // View details
                }}
                />
            ))}
            </div>
          ) : (
            <div className='mt-6 bg-white border border-gray-200/70 rounded-xl p-8 text-center'>
              <p className='text-sm font-medium text-gray-700'>No tasks found</p>
              <p className='text-xs text-gray-500 mt-1'>
                {allTasks.length > 0
                  ? `No tasks created in ${formatDateFilterLabel(dateFilter)}${
                      selectedPerson !== "All" || filterStatus !== "All"
                        ? " matching your selected filters"
                        : ""
                    }.`
                  : "Tasks you create will appear here."}
              </p>
              {allTasks.length > 0 && (
                <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>
                  {dateFilter.mode !== "all" && (
                    <button
                      type="button"
                      onClick={() => setDateFilter({ ...dateFilter, mode: "all" })}
                      className='card-btn'
                    >
                      View All Dates
                    </button>
                  )}
                  {isAnyFilterActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPerson("All");
                        setFilterStatus("All");
                        setDateFilter(getDefaultDateFilter());
                      }}
                      className='card-btn'
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Fixed Delete Confirmation Modal - Changed onclose to onClose */}
        <Modal 
          isOpen={openDeleteAlert} 
          onClose={handleCloseDeleteModal}  // Changed from onclose to onClose (camelCase)
          title="Delete Task"
        >
          <DeleteAlert 
            content={`Are you sure you want to delete "${taskToDelete?.title}"?`}
            onDelete={confirmDeleteTask}
          />
        </Modal>
    </DashboardLayout>
  )
}

export default ManageTasks