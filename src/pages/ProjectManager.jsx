import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, animate } from 'framer-motion';
import { RiArrowLeftLine, RiEyeLine, RiEyeOffLine, RiDeleteBin6Line, RiLoader4Line, RiLockPasswordLine, RiArrowUpLine, RiArrowDownLine, RiDraggable, RiSaveLine, RiSettings4Line, RiEditLine, RiFilePdfLine, RiBarChartBoxLine, RiAddLine, RiCloseLine, RiCheckLine, RiRefreshLine, RiLayoutGridLine, RiMenuLine } from 'react-icons/ri';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase';
import toast from 'react-hot-toast';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const AnimatedNumber = ({ value }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        const controls = animate(displayValue, value, {
            duration: 1,
            ease: "easeOut",
            onUpdate: (latest) => setDisplayValue(Math.floor(latest))
        });
        return () => controls.stop();
    }, [value]);

    return displayValue;
};

const ProjectManager = () => {
    const [isAuthorized, setIsAuthorized] = useState(sessionStorage.getItem('shonty_admin_auth') === 'true');
    const [secretCode, setSecretCode] = useState('');
    const [error, setError] = useState('');
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [isReordering, setIsReordering] = useState(false);
    const [isSavingOrder, setIsSavingOrder] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [newViews, setNewViews] = useState(0);
    const [isUpdatingViews, setIsUpdatingViews] = useState(false);
    const [viewMode, setViewMode] = useState('grid');

    // Hover Preview State
    const [hoveredImage, setHoveredImage] = useState(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [relativePos, setRelativePos] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        setMousePos({ x: e.clientX, y: e.clientY });
        const rect = e.currentTarget.getBoundingClientRect();
        setRelativePos({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100
        });
    };

    const handleAuthorize = (e) => {
        e.preventDefault();
        if (secretCode === 'Jenil@930@JH') {
            setIsAuthorized(true);
            sessionStorage.setItem('shonty_admin_auth', 'true');
            setError('');
        } else {
            setError('Invalid Secret Code');
            setSecretCode('');
        }
    };

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const { data: projectsData, error: projectsError } = await supabase
                .from('projects')
                .select('*')
                .order('order_index', { ascending: true });

            if (projectsError) throw projectsError;
            setProjects(projectsData || []);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthorized) {
            fetchProjects();
        }
    }, [isAuthorized]);

    const toggleEnabled = async (projectId, currentStatus) => {
        setUpdating(projectId);
        try {
            const { error } = await supabase
                .from('projects')
                .update({ enabled: !currentStatus })
                .eq('id', projectId);

            if (error) throw error;

            setProjects(projects.map(p => p.id === projectId ? { ...p, enabled: !currentStatus } : p));
            toast.success(`Project ${!currentStatus ? 'enabled' : 'disabled'}`);
        } catch (err) {
            console.error(err);
            toast.error('Error updating status');
        } finally {
            setUpdating(null);
        }
    };

    const saveOrder = async () => {
        setIsSavingOrder(true);
        try {
            const updates = projects.map((p, index) => ({
                id: p.id,
                order_index: index
            }));

            for (const update of updates) {
                const { error } = await supabase
                    .from('projects')
                    .update({ order_index: update.order_index })
                    .eq('id', update.id);
                if (error) throw error;
            }

            setIsReordering(false);
            toast.success('Order saved successfully!');
        } catch (err) {
            console.error(err);
            toast.error('Error saving order: ' + err.message);
        } finally {
            setIsSavingOrder(false);
        }
    };

    const onDragEnd = (result) => {
        if (!result.destination) return;
        const newProjects = Array.from(projects);
        const [reorderedItem] = newProjects.splice(result.source.index, 1);
        newProjects.splice(result.destination.index, 0, reorderedItem);
        setProjects(newProjects);
    };

    const handleUpdateViews = async () => {
        if (!editingProject) return;
        setIsUpdatingViews(true);
        try {
            const { error } = await supabase
                .from('projects')
                .update({ views_count: parseInt(newViews) })
                .eq('id', editingProject.id);

            if (error) throw error;
            toast.success('Views updated!');
            setEditingProject(null);
            fetchProjects();
        } catch (err) {
            toast.error('Failed to update views');
            console.error(err);
        } finally {
            setIsUpdatingViews(false);
        }
    };

    const deleteProject = async () => {
        if (!projectToDelete) return;

        setUpdating(projectToDelete.id);
        setShowDeleteModal(false);
        try {
            const { error } = await supabase
                .from('projects')
                .delete()
                .eq('id', projectToDelete.id);

            if (error) throw error;

            setProjects(projects.filter(p => p.id !== projectToDelete.id));
            setProjectToDelete(null);
            toast.success('Project deleted');
        } catch (err) {
            console.error(err);
            toast.error('Error deleting project');
        } finally {
            setUpdating(null);
        }
    };

    if (!isAuthorized) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-[#030303]">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md p-8 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl"
                >
                    <div className="flex justify-center mb-6">
                        <div className="p-4 rounded-lg bg-orange-500/10">
                            <RiLockPasswordLine className="text-orange-500" size={32} />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-orange-500 text-center mb-2">Admin Access</h2>
                    <p className="text-white/40 text-center mb-8 text-sm italic">Enter secret code to manage projects</p>

                    <form onSubmit={handleAuthorize} className="space-y-4">
                        <div>
                            <input
                                type="password"
                                value={secretCode}
                                onChange={(e) => setSecretCode(e.target.value)}
                                placeholder="Secret Code"
                                className="w-full px-6 py-4 rounded-lg bg-orange-500/5 border border-orange-500/20 text-white placeholder-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/10 transition-all text-sm"
                            />
                            {error && <p className="text-red-400 text-xs mt-2 ml-2">{error}</p>}
                        </div>
                        <button type="submit" className="w-full py-3 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition-all cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.2)]">
                            Authorize
                        </button>
                    </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-10 px-2 sm:px-4 md:px-10 text-white">
            <div className="max-w-full mx-auto">
                <div className="flex items-center gap-2 sm:gap-3 text-white/40 text-[10px] uppercase tracking-widest font-bold mb-4 sm:mb-6 ml-1 flex-wrap">
                    <Link to="/" className="hover:text-white transition-colors">Portfolio</Link>
                    <span>/</span>
                    <Link to="/admin" className="hover:text-white transition-colors">Dashboard</Link>
                    <span>/</span>
                    <span className="text-white/60">Manage Projects</span>
                </div>

                <div className="flex flex-col gap-4 sm:gap-6 mb-6 sm:mb-8 p-4 sm:p-6 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
                        <div className="flex items-center gap-4 sm:gap-6">
                            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
                                Project Manager
                                <button
                                    onClick={fetchProjects}
                                    disabled={loading}
                                    className={`p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-orange-500 hover:bg-orange-500/10 transition-all cursor-pointer ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    title="Refresh Projects"
                                >
                                    <RiRefreshLine size={16} className={loading ? 'animate-spin' : ''} />
                                </button>
                            </h1>
                            <div className="flex items-center gap-3 sm:gap-4 border-l border-white/10 pl-3 sm:pl-6 h-8">
                                <div className="flex flex-col">
                                    <span className="text-[9px] sm:text-[10px] text-white/40 uppercase font-bold tracking-wider">Total</span>
                                    <span className="text-xs sm:text-sm font-bold text-white">
                                        {loading ? '...' : <AnimatedNumber value={projects.length} />}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] sm:text-[10px] text-white/40 uppercase font-bold tracking-wider">Active</span>
                                    <span className="text-xs sm:text-sm font-bold text-white">
                                        {loading ? '...' : <AnimatedNumber value={projects.filter(p => p.enabled !== false).length} />}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="flex bg-white/5 rounded-lg border border-white/10 p-2">
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-1 rounded-md transition-all cursor-pointer ${viewMode === 'list' ? 'bg-white text-black' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                                    title="List View"
                                >
                                    <RiMenuLine size={18} />
                                </button>
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1 rounded-md transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-white text-black' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                                    title="Grid View"
                                >
                                    <RiLayoutGridLine size={18} />
                                </button>
                            </div>

                            {isReordering ? (
                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => { setIsReordering(false); fetchProjects(); }}
                                        className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-white/5 text-white/60 text-xs font-bold hover:bg-white/10 transition-all cursor-pointer text-center"
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={saveOrder}
                                        disabled={isSavingOrder}
                                        className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                                    >
                                        {isSavingOrder ? <RiLoader4Line className="animate-spin" /> : <RiSaveLine />}
                                        Save Order
                                    </motion.button>
                                </div>
                            ) : (
                                <>

                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => setIsReordering(true)}
                                        className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-white/5 text-white/60 border border-white/10 text-xs font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <RiDraggable />
                                        <span>Reorder</span>
                                    </motion.button>
                                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="flex-1 sm:flex-none">
                                        <Link to="/admin/create-project" className="h-full px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(249,115,22,0.2)]">
                                            <RiAddLine size={16} />
                                            <span className="hidden sm:inline">Add New</span>
                                            <span className="sm:hidden">Add</span>
                                        </Link>
                                    </motion.div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className={viewMode === 'list' ? "grid grid-cols-1 gap-2 sm:gap-3 animate-pulse" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse"}>
                        {[...Array(viewMode === 'list' ? 5 : 8)].map((_, i) => (
                            viewMode === 'list' ? (
                                <div key={i} className="p-3 sm:p-4 rounded-lg border border-white/5 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                                    <div className="flex items-center gap-3 sm:gap-4 flex-1">
                                        <div className="w-12 h-8 sm:w-16 sm:h-10 rounded-lg bg-white/10 flex-shrink-0" />
                                        <div className="space-y-2 flex-1">
                                            <div className="h-4 bg-white/10 rounded w-48 max-w-full" />
                                            <div className="flex gap-4">
                                                <div className="h-2 bg-white/5 rounded w-12" />
                                                <div className="h-2 bg-white/5 rounded w-12" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-auto">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/5" />
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/5" />
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/5" />
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/5" />
                                    </div>
                                </div>
                            ) : (
                                <div key={i} className="p-3 sm:p-4 rounded-lg border border-white/5 bg-white/[0.02] space-y-3">
                                    <div className="aspect-video rounded-lg bg-white/10 w-full" />
                                    <div className="h-4 bg-white/10 rounded w-3/4" />
                                    <div className="flex justify-between items-center">
                                        <div className="h-3 bg-white/5 rounded w-1/4" />
                                        <div className="h-3 bg-white/5 rounded w-1/4" />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <div className="h-8 flex-1 bg-white/5 rounded-lg" />
                                        <div className="h-8 flex-1 bg-white/5 rounded-lg" />
                                        <div className="h-8 flex-1 bg-white/5 rounded-lg" />
                                        <div className="h-8 flex-1 bg-white/5 rounded-lg" />
                                    </div>
                                </div>
                            )
                        ))}
                    </div>
                ) : (
                    <DragDropContext onDragEnd={onDragEnd}>
                        <Droppable droppableId="projects">
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className={viewMode === 'list' ? "grid grid-cols-1 gap-2 sm:gap-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"}
                                >
                                    {(isReordering ? projects : [...projects].sort((a, b) => {
                                        const aEnabled = a.enabled !== false;
                                        const bEnabled = b.enabled !== false;
                                        if (aEnabled === bEnabled) return 0;
                                        return aEnabled ? -1 : 1;
                                    })).map((project, index) => (
                                        <Draggable
                                            key={project.id}
                                            draggableId={project.id.toString()}
                                            index={index}
                                            isDragDisabled={!isReordering}
                                        >
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...(isReordering ? provided.dragHandleProps : {})}
                                                    className={`p-3 sm:p-4 rounded-lg border group ${isReordering ? 'cursor-grab active:cursor-grabbing' : ''} ${snapshot.isDragging ? 'bg-white/10 border-white/20 shadow-2xl z-50 ring-2 ring-white/20' : 'bg-white/5 border-white/10 hover:bg-white/[0.07] transition-colors'} ${viewMode === 'grid' ? 'h-full flex flex-col' : ''} ${project.enabled === false && !isReordering ? 'opacity-60 border-dashed grayscale-[0.5]' : ''}`}
                                                >
                                                    {viewMode === 'list' ? (
                                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                                                            <Link
                                                                to={isReordering ? '#' : `/project/${project.id}`}
                                                                className={`flex items-center gap-3 sm:gap-4 flex-1 min-w-0 ${isReordering ? 'pointer-events-none' : 'cursor-pointer'}`}
                                                            >
                                                                <div
                                                                    className="w-12 h-8 sm:w-16 sm:h-10 rounded-lg sm:rounded-lg overflow-hidden bg-white/10 flex-shrink-0 border border-white/5 cursor-zoom-in"
                                                                    onMouseEnter={() => setHoveredImage(project.images[0])}
                                                                    onMouseMove={handleMouseMove}
                                                                    onMouseLeave={() => setHoveredImage(null)}
                                                                >
                                                                    {project.images && project.images[0] && (
                                                                        <img src={project.images[0]} alt="" className="w-full h-full object-cover" />
                                                                    )}
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h3 className="font-semibold text-white group-hover:text-white transition-colors text-xs sm:text-sm truncate flex items-center gap-2">{project.title}{project.is_live_production && (<span className="px-1.5 py-0.5 rounded-md bg-green-500/20 text-green-400 border border-green-500/30 text-[8px] font-black uppercase tracking-widest">Live</span>)}</h3>
                                                                    <div className="flex items-center gap-3 sm:gap-6 mt-1 sm:mt-1.5">
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[8px] sm:text-[9px] text-white/20 uppercase font-black tracking-widest">Views</span>
                                                                            <span className="text-[10px] sm:text-xs font-bold text-white flex items-center gap-1">
                                                                                <RiBarChartBoxLine size={10} className="text-white/40 sm:hidden" />
                                                                                <RiBarChartBoxLine size={12} className="text-white/40 hidden sm:block" />
                                                                                <AnimatedNumber value={project.views_count || 0} />
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[8px] sm:text-[9px] text-white/20 uppercase font-black tracking-widest">Group</span>
                                                                            <span className="text-[10px] sm:text-xs font-bold text-white/60 truncate max-w-[60px] sm:max-w-none">{project.category}</span>
                                                                        </div>
                                                                        <div className="hidden sm:flex flex-col">
                                                                            <span className="text-[9px] text-white/20 uppercase font-black tracking-widest">Published</span>
                                                                            <span className="text-xs font-bold text-white/60">
                                                                                {new Date(project.created_at).toLocaleDateString()}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </Link>

                                                            <div className="flex items-center gap-1.5 sm:gap-2 self-end sm:self-auto">
                                                                {isReordering ? (
                                                                    <div className="flex items-center gap-2 px-2 sm:px-4">
                                                                        <RiDraggable size={14} className="text-white/20 sm:hidden" />
                                                                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/20">Drag to reorder</span>
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        <Link
                                                                            to={`/admin/edit-project/${project.id}`}
                                                                            className="p-1.5 sm:p-2 rounded-lg sm:rounded-lg bg-white/5 text-white/30 hover:bg-orange-500/10 hover:text-orange-500 transition-all border border-white/5 cursor-pointer"
                                                                            title="Edit Project"
                                                                        >
                                                                            <RiEditLine size={16} className="sm:hidden" />
                                                                            <RiEditLine size={18} className="hidden sm:block" />
                                                                        </Link>
                                                                        <button
                                                                            onClick={() => toggleEnabled(project.id, project.enabled)}
                                                                            disabled={updating === project.id}
                                                                            className={`p-1.5 sm:p-2 rounded-lg sm:rounded-lg transition-all cursor-pointer border border-white/5 bg-white/5 text-white/30 hover:bg-white/10 hover:text-white`}
                                                                            title={project.enabled ? 'Mark as Disabled' : 'Mark as Enabled'}
                                                                        >
                                                                            {updating === project.id ? <RiLoader4Line className="animate-spin" size={16} /> : (project.enabled ? <><RiEyeLine size={16} className="sm:hidden" /><RiEyeLine size={18} className="hidden sm:block" /></> : <><RiEyeOffLine size={16} className="sm:hidden" /><RiEyeOffLine size={18} className="hidden sm:block" /></>)}
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                setEditingProject(project);
                                                                                setNewViews(project.views_count || 0);
                                                                            }}
                                                                            className="p-1.5 sm:p-2 rounded-lg sm:rounded-lg bg-white/5 text-white/30 hover:bg-orange-500/10 hover:text-orange-500 transition-all border border-white/5 cursor-pointer"
                                                                            title="Adjust Views"
                                                                        >
                                                                            <RiBarChartBoxLine size={16} className="sm:hidden" />
                                                                            <RiBarChartBoxLine size={18} className="hidden sm:block" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                setProjectToDelete(project);
                                                                                setShowDeleteModal(true);
                                                                            }}
                                                                            disabled={updating === project.id}
                                                                            className="p-1.5 sm:p-2 rounded-lg sm:rounded-lg bg-red-500/10 text-red-500/50 hover:bg-red-500 hover:text-white transition-all border border-red-500/20 cursor-pointer"
                                                                            title="Delete Project"
                                                                        >
                                                                            <RiDeleteBin6Line size={16} className="sm:hidden" />
                                                                            <RiDeleteBin6Line size={18} className="hidden sm:block" />
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col h-full gap-3">
                                                            <Link
                                                                to={isReordering ? '#' : `/project/${project.id}`}
                                                                className={`relative aspect-video rounded-lg overflow-hidden bg-white/10 border border-white/5 ${isReordering ? 'pointer-events-none' : 'cursor-pointer group/img'}`}
                                                            >
                                                                {project.images && project.images[0] && (
                                                                    <img src={project.images[0]} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110" />
                                                                )}
                                                                {project.enabled === false && (
                                                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                                                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Disabled</span>
                                                                    </div>
                                                                )}
                                                                <div className="absolute top-2 left-2 flex gap-1.5">
                                                                    <div className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-md border border-white/10 text-[8px] font-bold text-white/60 uppercase tracking-widest">
                                                                        {project.category}
                                                                    </div>
                                                                    {project.is_live_production && (
                                                                        <div className="px-2 py-0.5 rounded bg-green-500 text-white border border-green-400 text-[8px] font-black uppercase tracking-widest animate-pulse">
                                                                            Live
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </Link>

                                                            <div className="flex-1 space-y-2">
                                                                <h3 className="font-bold text-white text-sm line-clamp-1">{project.title}</h3>
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-1.5 text-white/40">
                                                                        <RiBarChartBoxLine size={14} />
                                                                        <span className="text-xs font-bold"><AnimatedNumber value={project.views_count || 0} /></span>
                                                                    </div>
                                                                    <span className="text-[10px] text-white/20 font-medium">{new Date(project.created_at).toLocaleDateString()}</span>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
                                                                {isReordering ? (
                                                                    <div className="w-full py-1.5 flex items-center justify-center gap-2 px-2">
                                                                        <RiDraggable size={14} className="text-white/20" />
                                                                        <span className="text-[9px] font-bold uppercase tracking-widest text-white/20">Move</span>
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        <Link
                                                                            to={`/admin/edit-project/${project.id}`}
                                                                            className="flex-1 p-2 rounded-lg bg-white/5 text-white/30 hover:bg-white/10 hover:text-white transition-all border border-white/5 flex items-center justify-center cursor-pointer"
                                                                            title="Edit"
                                                                        >
                                                                            <RiEditLine size={16} />
                                                                        </Link>
                                                                        <button
                                                                            onClick={() => toggleEnabled(project.id, project.enabled)}
                                                                            disabled={updating === project.id}
                                                                            className="flex-1 p-2 rounded-lg bg-white/5 text-white/30 hover:bg-white/10 hover:text-white transition-all border border-white/5 flex items-center justify-center cursor-pointer"
                                                                        >
                                                                            {updating === project.id ? <RiLoader4Line className="animate-spin" size={16} /> : (project.enabled ? <RiEyeLine size={16} /> : <RiEyeOffLine size={16} />)}
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                setEditingProject(project);
                                                                                setNewViews(project.views_count || 0);
                                                                            }}
                                                                            className="flex-1 p-2 rounded-lg bg-white/5 text-white/30 hover:bg-white/10 hover:text-white transition-all border border-white/5 flex items-center justify-center cursor-pointer"
                                                                        >
                                                                            <RiBarChartBoxLine size={16} />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                setProjectToDelete(project);
                                                                                setShowDeleteModal(true);
                                                                            }}
                                                                            className="flex-1 p-2 rounded-lg bg-red-500/10 text-red-500/50 hover:bg-red-500 hover:text-white transition-all border border-red-500/20 flex items-center justify-center cursor-pointer"
                                                                        >
                                                                            <RiDeleteBin6Line size={16} />
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}

                                    {/* Finished Illustration/Text */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        className="mt-6 sm:mt-8 py-8 sm:py-10 border-t border-white/5 text-center space-y-3"
                                    >
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                                            <RiCheckLine className="text-orange-500" size={20} />
                                        </div>
                                        <h4 className="text-xs sm:text-sm font-bold text-white/60 uppercase tracking-widest">Everything is up to date</h4>
                                        <p className="text-[10px] sm:text-[11px] text-white/20 font-medium">You've reached the end of your project list. ✨</p>
                                    </motion.div>
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {showDeleteModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowDeleteModal(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-sm p-6 rounded-lg bg-[#0A0A0A] border border-white/10 shadow-2xl"
                        >
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
                                    <RiDeleteBin6Line className="text-red-500" size={32} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">Delete Project?</h3>
                                    <p className="text-white/40 text-sm">
                                        Are you sure you want to delete <span className="text-white font-medium">"{projectToDelete?.title}"</span>? This action cannot be undone.
                                    </p>
                                </div>
                                <div className="flex gap-3 w-full pt-2">
                                    <button
                                        onClick={() => setShowDeleteModal(false)}
                                        className="flex-1 py-3 rounded-lg bg-white/5 text-white text-sm font-bold hover:bg-white/10 transition-all cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={deleteProject}
                                        className="flex-1 py-3 rounded-lg bg-white text-black text-sm font-bold hover:bg-gray-200 transition-all cursor-pointer shadow-lg shadow-white/5"
                                    >
                                        Confirm Delete
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Cursor Following Preview */}
            <AnimatePresence>
                {hoveredImage && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="fixed pointer-events-none z-[999] overflow-hidden rounded-lg border border-white/20 shadow-2xl bg-black/50 backdrop-blur-md"
                        style={{
                            left: mousePos.x + 20,
                            top: mousePos.y - 190,
                            width: '300px',
                            aspectRatio: '16/9'
                        }}
                    >
                        <div className="relative w-full h-full">
                            <img src={hoveredImage} alt="Preview" className="w-full h-full object-cover" />
                            <div
                                className="absolute w-2 h-2 bg-white rounded-full border border-black/50 shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                                style={{
                                    left: `${relativePos.x}%`,
                                    top: `${relativePos.y}%`,
                                    transform: 'translate(-50%, -50%)'
                                }}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Views Edit Modal */}
            <AnimatePresence>
                {editingProject && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setEditingProject(null)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-sm bg-[#0d0d0d] rounded-[24px] border border-white/10 shadow-3xl overflow-hidden"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <div>
                                    <h4 className="text-sm font-bold text-white uppercase tracking-widest">Adjust Views</h4>
                                    <p className="text-[10px] font-bold text-white/40 truncate max-w-[200px]">{editingProject.title}</p>
                                </div>
                                <button onClick={() => setEditingProject(null)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/20 hover:text-white transition-all cursor-pointer">
                                    <RiCloseLine size={18} />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">View Count</label>
                                    <input
                                        type="number"
                                        value={newViews}
                                        onChange={(e) => setNewViews(e.target.value)}
                                        className="w-full px-5 py-4 rounded-lg bg-white/5 border border-white/10 text-white font-bold focus:outline-none focus:border-white/30 transition-all"
                                    />
                                </div>
                                <button
                                    onClick={handleUpdateViews}
                                    disabled={isUpdatingViews}
                                    className="w-full py-4 rounded-lg bg-white text-black font-black uppercase text-[10px] tracking-[0.2em] hover:bg-gray-200 transition-all disabled:opacity-50 cursor-pointer"
                                >
                                    {isUpdatingViews ? 'Updating...' : 'Save View Count'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div >
    );

};

export default ProjectManager;
