import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, animate } from 'framer-motion';
import { RiLockPasswordLine, RiFolderLine, RiAddLine, RiFilePdfLine, RiBarChartBoxLine, RiSettings4Line, RiArrowRightUpLine, RiCheckLine, RiLoader4Line, RiCloseLine, RiBarChartLine, RiEditLine, RiRefreshLine } from 'react-icons/ri';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase';
import toast from 'react-hot-toast';
import Cropper from 'react-easy-crop';
import getCroppedImg from '../utils/cropImage';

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

const Dashboard = () => {
    const [isAuthorized, setIsAuthorized] = useState(sessionStorage.getItem('shonty_admin_auth') === 'true');
    const [secretCode, setSecretCode] = useState('');
    const [error, setError] = useState('');
    const [stats, setStats] = useState({ totalProjects: 0, activeProjects: 0, totalProjectViews: 0, topProjects: [], siteViews: 0 });
    const [loading, setLoading] = useState(true);

    // Resume states
    const [resumeAdded, setResumeAdded] = useState(false);
    const [pendingResume, setPendingResume] = useState(null);
    const [showPreview, setShowPreview] = useState(false);
    const [isUploadingResume, setIsUploadingResume] = useState(false);
    const [isDragActive, setIsDragActive] = useState(false);
    const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);

    // View Edit states
    const [editingProject, setEditingProject] = useState(null);
    const [newViews, setNewViews] = useState(0);
    const [isUpdatingViews, setIsUpdatingViews] = useState(false);

    // Site Views states
    const [isEditingSiteViews, setIsEditingSiteViews] = useState(false);
    const [newSiteViews, setNewSiteViews] = useState(0);
    const [isUpdatingSiteViews, setIsUpdatingSiteViews] = useState(false);

    // Profile states
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [profileImage, setProfileImage] = useState('');
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
    const [pendingProfileImage, setPendingProfileImage] = useState(null);
    const [isDragActiveProfile, setIsDragActiveProfile] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [imageToCrop, setImageToCrop] = useState(null);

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

    const fetchStats = async () => {
        setLoading(true);
        try {
            // Fetch Projects
            const { data: projects, error: projectsError } = await supabase
                .from('projects')
                .select('*');

            if (projectsError) throw projectsError;

            // Fetch Site Views
            const { data: siteViewsData, error: siteViewsError } = await supabase
                .from('views')
                .select('count')
                .eq('id', 'portfolio')
                .single();

            const siteViews = siteViewsData?.count || 0;
            const totalProjectViews = projects.reduce((acc, p) => acc + (p.views_count || 0), 0);
            const activeProjects = projects.filter(p => p.enabled !== false).length;
            const topProjects = [...projects].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 3);

            setStats({
                totalProjects: projects.length,
                activeProjects,
                totalProjectViews,
                topProjects,
                siteViews
            });

            // Fetch Profile
            const { data: profileData } = await supabase
                .from('profile')
                .select('image')
                .single();
            if (profileData?.image) setProfileImage(profileData.image);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthorized) {
            fetchStats();
        }
    }, [isAuthorized]);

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
            fetchStats();
        } catch (err) {
            toast.error('Failed to update views');
        } finally {
            setIsUpdatingViews(false);
        }
    };

    const handleUpdateSiteViews = async () => {
        setIsUpdatingSiteViews(true);
        try {
            const { error } = await supabase
                .from('views')
                .update({ count: parseInt(newSiteViews) })
                .eq('id', 'portfolio');

            if (error) throw error;
            toast.success('Site views updated!');
            setIsEditingSiteViews(false);
            fetchStats();
        } catch (err) {
            toast.error('Failed to update site views');
        } finally {
            setIsUpdatingSiteViews(false);
        }
    };

    const closeProfileModal = () => {
        setIsProfileModalOpen(false);
        setImageToCrop(null);
        setPendingProfileImage(null);
        setZoom(1);
    };

    const handleUpdateProfile = async () => {
        if (!pendingProfileImage && !imageToCrop) return;
        setIsUpdatingProfile(true);
        const loadingToast = toast.loading('Processing image...');
        try {
            let imageToUpload = pendingProfileImage;

            // 1. Crop image if we have a crop area
            if (imageToCrop && croppedAreaPixels) {
                const croppedBlob = await getCroppedImg(imageToCrop, croppedAreaPixels);
                imageToUpload = new File([croppedBlob], 'profile.jpg', { type: 'image/jpeg' });
            }

            if (!imageToUpload) throw new Error('No image to upload');

            toast.loading('Uploading to storage...', { id: loadingToast });

            // 2. Get current profile to find old image path
            const { data: currentProfile } = await supabase
                .from('profile')
                .select('image')
                .single();

            const oldImageUrl = currentProfile?.image;

            // 2. Upload new image
            const fileName = `profile-${Date.now()}-${imageToUpload.name || 'photo.jpg'}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('profile_photo')
                .upload(fileName, imageToUpload);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('profile_photo')
                .getPublicUrl(fileName);

            // 3. Update profile table
            const { error: updateError } = await supabase
                .from('profile')
                .upsert({ id: 1, image: publicUrl });

            if (updateError) throw updateError;

            // 4. Delete old image if it exists and is in our storage
            if (oldImageUrl && oldImageUrl.includes('/storage/v1/object/public/profile_photo/')) {
                const oldPath = oldImageUrl.split('/profile_photo/')[1];
                if (oldPath) {
                    await supabase.storage
                        .from('profile_photo')
                        .remove([oldPath]);
                }
            }

            toast.success('Profile image updated!', { id: loadingToast });
            setProfileImage(publicUrl);
            setPendingProfileImage(null);
            closeProfileModal();
            fetchStats();
        } catch (err) {
            toast.error(err.message || 'Failed to update profile', { id: loadingToast });
        } finally {
            setIsUpdatingProfile(false);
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
                    <h2 className="text-2xl font-bold text-orange-500 text-center mb-2">Admin Dashboard</h2>
                    <p className="text-white/40 text-center mb-8 text-sm italic">Secure Access Portal</p>

                    <form onSubmit={handleAuthorize} className="space-y-4">
                        <div>
                            <input
                                type="password"
                                value={secretCode}
                                onChange={(e) => setSecretCode(e.target.value)}
                                placeholder="Secret Code"
                                className="w-full px-6 py-4 rounded-lg bg-white/5 border border-orange-500/20 text-white placeholder-white/20 focus:outline-none focus:border-orange-500/50 transition-all text-sm"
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
        <div className="min-h-screen pt-24 pb-10 px-4 md:px-10 text-white">
            <div className="max-w-full mx-auto">
                <div className="flex items-center gap-2 text-white/40 text-[10px] uppercase tracking-widest font-bold mb-6">
                    <Link to="/" className="hover:text-white transition-colors">Portfolio</Link>
                    <span>/</span>
                    <span className="text-orange-500/80">Admin Dashboard</span>
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-2 flex items-center gap-4 text-balance">
                            ADMIN <span className="text-orange-500">DASHBOARD</span>
                            <button
                                onClick={fetchStats}
                                disabled={loading}
                                className={`p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-orange-500 hover:bg-orange-500/10 transition-all cursor-pointer ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                title="Refresh Data"
                            >
                                <RiRefreshLine size={20} className={loading ? 'animate-spin' : ''} />
                            </button>
                        </h1>
                        <p className="text-white/40 text-sm font-medium">Welcome back, Jenil. Manage your portfolio and assets here.</p>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 w-full sm:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setIsProfileModalOpen(true)}
                            className="px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white/60 text-[11px] font-bold hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <RiEditLine size={16} />
                            Update Profile
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setIsResumeModalOpen(true)}
                            className="px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white/60 text-[11px] font-bold hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <RiFilePdfLine size={16} />
                            Update Resume
                        </motion.button>
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                            <Link
                                to="/admin/manage-project"
                                className="h-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white/60 text-[11px] font-bold hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                                <RiSettings4Line size={16} />
                                Manage Projects
                            </Link>
                        </motion.div>
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                            <Link
                                to="/admin/create-project"
                                className="h-full px-6 py-3 rounded-lg bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(249,115,22,0.2)]"
                            >
                                <RiAddLine size={18} />
                                New Project
                            </Link>
                        </motion.div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    {/* 1. Total Site Views */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-8 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl group hover:border-white/20 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 rounded-lg bg-orange-500/10 text-orange-400">
                                <RiBarChartBoxLine size={24} />
                            </div>
                            <span className="text-[10px] font-black text-orange-500/40 uppercase tracking-widest">Analytics</span>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <h3 className="text-3xl font-black text-white mb-1">
                                    {loading ? '...' : <AnimatedNumber value={stats.siteViews} />}
                                </h3>
                                <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Total Site Views</p>
                            </div>
                            <button
                                onClick={() => {
                                    setNewSiteViews(stats.siteViews);
                                    setIsEditingSiteViews(true);
                                }}
                                className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all cursor-pointer"
                            >
                                <RiBarChartBoxLine size={14} />
                            </button>
                        </div>
                    </motion.div>

                    {/* 2. Active Projects */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-8 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl group hover:border-white/20 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 rounded-lg bg-orange-500/10 text-orange-400">
                                <RiCheckLine size={24} />
                            </div>
                            <span className="text-[10px] font-black text-orange-500/40 uppercase tracking-widest">Active</span>
                        </div>
                        <h3 className="text-3xl font-black text-white mb-1">
                            {loading ? '...' : <AnimatedNumber value={stats.activeProjects} />}
                        </h3>
                        <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Live Projects</p>
                    </motion.div>

                    {/* 3. Total Projects */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="p-8 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl group hover:border-white/20 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 rounded-lg bg-orange-500/10 text-orange-400">
                                <RiFolderLine size={24} />
                            </div>
                            <span className="text-[10px] font-black text-orange-500/40 uppercase tracking-widest">Projects</span>
                        </div>
                        <h3 className="text-3xl font-black text-white mb-1">
                            {loading ? '...' : <AnimatedNumber value={stats.totalProjects} />}
                        </h3>
                        <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Total Published</p>
                    </motion.div>

                    {/* 4. Total Project Views */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="p-8 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl group hover:border-white/20 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 rounded-lg bg-orange-500/10 text-orange-400">
                                <RiBarChartLine size={24} />
                            </div>
                            <span className="text-[10px] font-black text-orange-500/40 uppercase tracking-widest">Engagement</span>
                        </div>
                        <h3 className="text-3xl font-black text-white mb-1">
                            {loading ? '...' : <AnimatedNumber value={stats.totalProjectViews} />}
                        </h3>
                        <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Total Project Views</p>
                    </motion.div>
                </div>

                <div className="w-full">
                    {/* Best Projects Section */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                                    <RiBarChartBoxLine size={18} />
                                </span>
                                Best Performing Projects
                            </h2>
                            <Link to="/admin/manage-project" className="text-[10px] font-black uppercase tracking-widest text-white/20 hover:text-white transition-colors flex items-center gap-1">
                                View All <RiArrowRightUpLine size={12} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {loading ? (
                                [...Array(3)].map((_, i) => (
                                    <div key={i} className="bg-white/[0.03] border border-white/5 rounded-lg p-6 flex flex-col group animate-pulse">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-14 h-14 rounded-lg bg-white/10" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 bg-white/10 rounded w-2/3" />
                                                <div className="h-3 bg-white/5 rounded w-1/3" />
                                            </div>
                                        </div>
                                        <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                                            <div className="space-y-2">
                                                <div className="h-2 bg-white/5 rounded w-12" />
                                                <div className="h-4 bg-white/10 rounded w-8" />
                                            </div>
                                            <div className="w-10 h-10 rounded-lg bg-white/5" />
                                        </div>
                                    </div>
                                ))
                            ) : stats.topProjects.map((p, i) => (
                                <div
                                    key={i}
                                    className="bg-white/[0.03] border border-white/5 rounded-lg p-6 flex flex-col group hover:bg-white/[0.05] hover:border-white/10 transition-all"
                                >
                                    <div className="flex items-center gap-4 mb-4">
                                        <div
                                            className="w-14 h-14 rounded-lg overflow-hidden bg-white/10 border border-white/5 flex-shrink-0 cursor-zoom-in"
                                            onMouseEnter={() => setHoveredImage(p.images[0])}
                                            onMouseMove={handleMouseMove}
                                            onMouseLeave={() => setHoveredImage(null)}
                                        >
                                            {p.images && p.images[0] ? (
                                                <img src={p.images[0]} alt="" className="w-full h-full object-cover transform group-hover:scale-125 transition-transform duration-500 ease-in-out" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-white/10">
                                                    <RiFolderLine size={24} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="overflow-hidden">
                                            <h4 className="text-sm font-bold text-white group-hover:text-orange-400 transition-colors uppercase tracking-tight truncate">{p.title}</h4>
                                            <p className="text-[10px] text-white/20 font-black uppercase tracking-widest truncate">{p.category}</p>
                                        </div>
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <p className="text-[9px] text-white/20 font-black uppercase tracking-widest">Total Views</p>
                                            <div className="text-base font-black text-white flex items-center gap-1.5">
                                                <AnimatedNumber value={p.views_count || 0} />
                                                <RiBarChartBoxLine size={12} className="text-white/20" />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Link
                                                to={`/admin/edit-project/${p.id}`}
                                                className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                                                title="Edit Project"
                                            >
                                                <RiEditLine size={16} />
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    setEditingProject(p);
                                                    setNewViews(p.views_count || 0);
                                                }}
                                                className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                                                title="Edit Views"
                                            >
                                                <RiBarChartBoxLine size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Resume Upload Modal */}
            <AnimatePresence>
                {isResumeModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsResumeModalOpen(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-xl bg-[#0d0d0d] rounded-[24px] border border-white/10 shadow-3xl overflow-hidden"
                        >
                            <div className="p-8 border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-4">

                                    <div>
                                        <h4 className="text-lg font-bold text-white uppercase tracking-tight">Update Resume</h4>
                                        <p className="text-[10px] text-white/20 uppercase tracking-widest font-black">Cloud Asset Management</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsResumeModalOpen(false)} className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-white/20 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
                                    <RiCloseLine size={20} />
                                </button>
                            </div>

                            <div className="p-8">
                                <div
                                    onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                                    onDragLeave={() => setIsDragActive(false)}
                                    onDrop={() => setIsDragActive(false)}
                                    className={`relative group border-2 border-dashed transition-all duration-500 text-center overflow-hidden rounded-lg p-12 
                                        ${resumeAdded ? 'border-green-500/30 bg-green-500/[0.03]' :
                                            (isDragActive ? 'border-white/50 bg-white/10 scale-[1.01] shadow-2xl' :
                                                (pendingResume ? 'border-white/40 bg-white/[0.04]' : 'border-white/10 hover:border-white/30 bg-white/[0.02]'))}`}
                                >
                                    <AnimatePresence mode="wait">
                                        {resumeAdded ? (
                                            <motion.div
                                                key="success"
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="flex flex-col items-center justify-center py-2"
                                            >
                                                <div className="w-16 h-16 rounded-full bg-orange-500/20 flex items-center justify-center mb-4">
                                                    <RiCheckLine className="text-orange-500" size={32} />
                                                </div>
                                                <p className="text-lg font-bold text-orange-400">Resume Published!</p>
                                                <p className="text-xs text-orange-500/40 mt-1 uppercase tracking-widest font-black">Changes are now live</p>
                                            </motion.div>
                                        ) : pendingResume ? (
                                            <motion.div
                                                key="pending"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex flex-col items-center justify-center space-y-6"
                                            >
                                                <div className="w-16 h-16 rounded-lg bg-white/10 flex items-center justify-center relative">
                                                    <RiFilePdfLine className="text-red-400" size={32} />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-sm font-bold text-white truncate max-w-[200px] mx-auto">{pendingResume.name}</p>
                                                    <p className="text-[9px] text-white/20 uppercase tracking-widest font-black">{(pendingResume.size / 1024 / 1024).toFixed(2)} MB • READY</p>
                                                </div>
                                                <div className="flex gap-4 w-full">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setShowPreview(true); }}
                                                        className="flex-1 py-3 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-white/60 hover:text-orange-500 transition-all cursor-pointer"
                                                    >
                                                        Preview
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setPendingResume(null); }}
                                                        className="flex-1 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-[9px] font-black uppercase tracking-widest text-red-500/60 hover:text-red-500 transition-all cursor-pointer"
                                                    >
                                                        Discard
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={async (e) => {
                                                        e.stopPropagation();
                                                        setIsUploadingResume(true);
                                                        const loadingToast = toast.loading('Uploading...');
                                                        try {
                                                            const { error } = await supabase.storage.from('projects').upload('site-assets/cv-main.pdf', pendingResume, {
                                                                upsert: true,
                                                                cacheControl: '0'
                                                            });
                                                            if (error) throw error;
                                                            localStorage.setItem('resume_updated', Date.now().toString());
                                                            setResumeAdded(true);
                                                            setPendingResume(null);
                                                            setTimeout(() => {
                                                                setResumeAdded(false);
                                                                setIsResumeModalOpen(false);
                                                            }, 2000);
                                                            toast.success('Resume Updated!', { id: loadingToast });
                                                        } catch (err) {
                                                            toast.error(err.message, { id: loadingToast });
                                                        } finally {
                                                            setIsUploadingResume(false);
                                                        }
                                                    }}
                                                    disabled={isUploadingResume}
                                                    className="w-full py-3.5 rounded-lg bg-orange-500 text-white text-xs font-black uppercase tracking-widest hover:bg-orange-600 transition-all disabled:opacity-50 cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                                                >
                                                    {isUploadingResume ? <><RiLoader4Line className="animate-spin inline" /> Updating...</> : 'Publish Changes'}
                                                </button>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="idle"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="py-4"
                                            >
                                                <div className="w-14 h-14 rounded-lg bg-white/5 flex items-center justify-center mx-auto mb-4">
                                                    <RiFilePdfLine className="text-white/20" size={28} />
                                                </div>
                                                <p className="text-xs font-bold text-white/40">Drag & drop or Click to upload</p>
                                                <p className="text-[9px] text-white/10 mt-2 uppercase tracking-widest font-black">PDF Only • Max 10MB</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {!pendingResume && !resumeAdded && (
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) setPendingResume(file);
                                                e.target.value = '';
                                            }}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Site Views Edit Modal */}
            <AnimatePresence>
                {isEditingSiteViews && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsEditingSiteViews(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-sm bg-[#0d0d0d] rounded-[24px] border border-white/10 shadow-3xl overflow-hidden"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <h4 className="text-sm font-bold text-white uppercase tracking-widest">Adjust Site Views</h4>
                                <button onClick={() => setIsEditingSiteViews(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/20 hover:text-white transition-all cursor-pointer">
                                    <RiCloseLine size={18} />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">Global Counter</label>
                                    <input
                                        type="number"
                                        value={newSiteViews}
                                        onChange={(e) => setNewSiteViews(e.target.value)}
                                        className="w-full px-5 py-4 rounded-lg bg-white/5 border border-white/10 text-white font-bold focus:outline-none focus:border-white/30 transition-all"
                                    />
                                </div>
                                <button
                                    onClick={handleUpdateSiteViews}
                                    disabled={isUpdatingSiteViews}
                                    className="w-full py-4 rounded-lg bg-white text-black font-black uppercase text-[10px] tracking-[0.2em] hover:bg-gray-200 transition-all disabled:opacity-50 cursor-pointer"
                                >
                                    {isUpdatingSiteViews ? <><RiLoader4Line className="animate-spin inline" /> Updating...</> : 'Save Global Stats'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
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
                                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">New View Count</label>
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
                                    className="w-full py-4 rounded-lg bg-orange-500 text-white font-black uppercase text-[10px] tracking-[0.2em] hover:bg-orange-600 shadow-[0_0_15px_rgba(249,115,22,0.2)] transition-all disabled:opacity-50 cursor-pointer"
                                >
                                    {isUpdatingViews ? <><RiLoader4Line className="animate-spin inline" /> Updating...</> : 'Save Analytics'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* PDF Preview Modal */}
            <AnimatePresence>
                {showPreview && pendingResume && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowPreview(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full h-full max-w-5xl bg-[#0d0d0d] rounded-[32px] border border-white/10 shadow-3xl flex flex-col overflow-hidden"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-black/40 backdrop-blur-md">
                                <div className="flex items-center gap-4">

                                    <div>
                                        <h4 className="text-base font-bold text-white">{pendingResume.name}</h4>
                                        <p className="text-[10px] text-white/20 uppercase tracking-widest font-black">Development Preview • Not Published</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowPreview(false)}
                                    className="w-12 h-12 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                                >
                                    <RiCloseLine size={28} />
                                </button>
                            </div>
                            <div className="flex-1 w-full bg-[#1A1A1A] overflow-hidden">
                                <iframe
                                    src={URL.createObjectURL(pendingResume)}
                                    className="w-full h-full border-none"
                                    title="Resume Preview"
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Profile Update Modal */}
            <AnimatePresence>
                {isProfileModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeProfileModal}
                            className="absolute inset-0 bg-black/40 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-sm bg-[#0d0d0d] rounded-[24px] border border-white/10 shadow-3xl overflow-hidden"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <h4 className="text-sm font-bold text-white uppercase tracking-widest">Update Profile Image</h4>
                                <button onClick={closeProfileModal} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/20 hover:text-white transition-all cursor-pointer">
                                    <RiCloseLine size={18} />
                                </button>
                            </div>
                            <div className="p-0 space-y-0">
                                {imageToCrop ? (
                                    <div className="flex flex-col">
                                        <div className="relative w-full h-80 bg-[#111]">
                                            <Cropper
                                                image={imageToCrop}
                                                crop={crop}
                                                zoom={zoom}
                                                aspect={1}
                                                cropShape="round"
                                                showGrid={false}
                                                onCropChange={setCrop}
                                                onCropComplete={(prev, pixel) => setCroppedAreaPixels(pixel)}
                                                onZoomChange={setZoom}
                                            />
                                        </div>
                                        <div className="p-8 bg-[#0d0d0d] space-y-6">
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-white/20">Zoom Intensity</span>
                                                    <span className="text-[10px] font-black text-white/40">{Math.round(zoom * 100)}%</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    value={zoom}
                                                    min={1}
                                                    max={3}
                                                    step={0.1}
                                                    aria-labelledby="Zoom"
                                                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                                                    className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-white"
                                                />
                                            </div>
                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => {
                                                        setImageToCrop(null);
                                                        setPendingProfileImage(null);
                                                    }}
                                                    className="flex-1 py-4 rounded-lg bg-white/5 border border-white/10 text-white/40 font-black uppercase text-[10px] tracking-widest hover:text-white transition-all cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleUpdateProfile}
                                                    disabled={isUpdatingProfile}
                                                    className="flex-[2] py-4 rounded-lg bg-white text-black font-black uppercase text-[10px] tracking-[0.2em] hover:bg-gray-200 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                                >
                                                    {isUpdatingProfile ? <><RiLoader4Line className="animate-spin inline" /> Uploading...</> : 'Save Cropped Photo'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-8 space-y-4">
                                        <div
                                            onDragOver={(e) => { e.preventDefault(); setIsDragActiveProfile(true); }}
                                            onDragLeave={() => setIsDragActiveProfile(false)}
                                            onDrop={() => setIsDragActiveProfile(false)}
                                            className={`relative group border-2 border-dashed transition-all duration-500 text-center overflow-hidden rounded-lg p-8 
                                                ${isDragActiveProfile ? 'border-white/50 bg-white/10 scale-[1.01]' :
                                                    (pendingProfileImage ? 'border-white/40 bg-white/[0.04]' : 'border-white/10 hover:border-white/30 bg-white/[0.02]')}`}
                                        >
                                            <div className="py-4">
                                                <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center mx-auto mb-3">
                                                    <RiAddLine className="text-white/20" size={24} />
                                                </div>
                                                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Drop profile photo here</p>
                                            </div>

                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.addEventListener('load', () => setImageToCrop(reader.result));
                                                        reader.readAsDataURL(file);
                                                        setPendingProfileImage(file);
                                                    }
                                                    e.target.value = '';
                                                }}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                        </div>

                                        {profileImage && (
                                            <div className="flex items-center gap-4 p-4 rounded-lg bg-white/[0.02] border border-white/5">
                                                <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 flex-shrink-0">
                                                    <img src={profileImage} alt="Current" className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Current Photo</p>
                                                    <p className="text-[10px] text-white/40 truncate max-w-[180px]">Active on your portfolio</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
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
        </div>
    );
};

export default Dashboard;
