import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiLockPasswordLine, RiAddLine, RiCloseLine, RiImageAddLine, RiCheckLine, RiArrowLeftLine, RiSave3Line, RiLoader4Line, RiEyeLine, RiEyeOffLine, RiCalendarLine, RiTimeLine, RiListCheck, RiDraggable, RiStarFill, RiStarLine, RiArrowDownSLine, RiBold, RiItalic, RiRestartLine } from 'react-icons/ri';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase';
import toast from 'react-hot-toast';
import CustomCalendar from '../components/CustomCalendar';

const Admin = () => {
    const [isAuthorized, setIsAuthorized] = useState(sessionStorage.getItem('shonty_admin_auth') === 'true');
    const [secretCode, setSecretCode] = useState('');
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 500);
        return () => clearTimeout(timer);
    }, []);

    // Form State
    const [project, setProject] = useState({
        id: '',
        title: '',
        category: '',
        description: '',
        projectGoal: '',
        aspect_ratio: '16/10',
        tech: [],
        features: '',
        techStackDescription: '',
        developmentProcess: '',
        enabled: true,
        is_live_production: false,
        created_at: new Date().toISOString(),
        order_index: 0,
        cover_image: ''
    });

    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [techInput, setTechInput] = useState('');
    const [isDragActive, setIsDragActive] = useState(false);
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [aspectOpen, setAspectOpen] = useState(false);
    const [undoStack, setUndoStack] = useState([]);

    const CATEGORY_OPTIONS = [
        'Canva Design',
        'Post Creation',
        'Social Media Design',
        'Ad Creative',
        'Paid Ads Campaign',
        'Brand Identity',
        'Content Strategy',
        'Carousel Design',
        'Digital Marketing',
        'Thumbnail Design',
        'Email Marketing',
        'Infographic',
        'Logo Design',
        'Website Design',
        'Marketing Automation',
        'Copywriting',
        'Graphic Design',
        'Other'
    ];

    const ASPECT_RATIO_OPTIONS = [
        { label: 'Standard (16:10)', value: '16/10' },
        { label: 'Widescreen (16:9)', value: '16/9' },
        { label: 'Classic (4:3)', value: '4/3' },
        { label: 'Square (1:1)', value: '1/1' },
        { label: 'Vertical / Story (9:16)', value: '9/16' },
        { label: 'Auto', value: 'auto' }
    ];

    // Auto-generate slug from title
    useEffect(() => {
        if (project.title) {
            const slug = project.title
                .toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, '') // Remove non-word characters (except spaces and dashes)
                .replace(/[\s_-]+/g, '-')  // Replace spaces, underscores, and multiple dashes with a single dash
                .replace(/^-+|-+$/g, '');   // Remove leading and trailing dashes

            setProject(prev => ({ ...prev, id: slug }));
        }
    }, [project.title]);

    const handleAuthorize = (e) => {
        e.preventDefault();
        if (secretCode === 'Jenil@930@JH') {
            setIsLoading(true);
            setIsAuthorized(true);
            sessionStorage.setItem('shonty_admin_auth', 'true');
            setError('');
            // Trigger skeleton pulse after auth
            setTimeout(() => setIsLoading(false), 800);
        } else {
            setError('Invalid Secret Code');
            setSecretCode('');
        }
    };


    const addListItem = (field, value, setInput) => {
        if (!value.trim()) return;
        setProject({
            ...project,
            [field]: [...project[field], value.trim()]
        });
        setInput('');
    };

    const removeListItem = (field, index) => {
        const newList = [...project[field]];
        newList.splice(index, 1);
        setProject({
            ...project,
            [field]: newList
        });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImages([...images, ...files]);

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviews([...previews, ...newPreviews]);
    };

    const onDragEnd = (result) => {
        if (!result.destination) return;
        const items = Array.from(previews);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        setPreviews(items);

        // Reorder corresponding image files
        const imgItems = Array.from(images);
        const [reorderedImg] = imgItems.splice(result.source.index, 1);
        imgItems.splice(result.destination.index, 0, reorderedImg);
        setImages(imgItems);
    };

    const setAsCover = (url) => {
        setProject({ ...project, cover_image: url });
        toast.success('Cover image updated');
    };

    const removeImage = (index) => {
        const urlToRemove = previews[index];
        const updatedPreviews = previews.filter((_, i) => i !== index);
        setPreviews(updatedPreviews);

        const updatedImages = images.filter((_, i) => i !== index);
        setImages(updatedImages);

        if (project.cover_image === urlToRemove) {
            setProject({ ...project, cover_image: updatedPreviews[0] || '' });
        }
    };

    const insertFormat = (field, format) => {
        const textarea = document.getElementById(field);
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        setProject(prev => {
            // Save current state to undo stack before modifying
            setUndoStack(uPrev => [JSON.parse(JSON.stringify(prev)), ...uPrev].slice(0, 50));

            const text = prev[field] || '';
            const selectedText = text.substring(start, end);
            let replacement = '';
            let offset = 0;

            if (format === 'bullet') {
                if (selectedText.includes('\n')) {
                    replacement = selectedText.split('\n').map(line => line.trim() ? `• ${line}` : line).join('\n');
                } else {
                    replacement = `• ${selectedText || ' '}`;
                }
            } else if (format === 'bold') {
                // Basic toggle: if selected text is already wrapped in **, unwrap it
                if (selectedText.startsWith('**') && selectedText.endsWith('**') && selectedText.length >= 4) {
                    replacement = selectedText.slice(2, -2);
                    offset = -2;
                } else {
                    replacement = `**${selectedText || 'bold text'}**`;
                    offset = 2;
                }
            } else if (format === 'italic') {
                // Basic toggle: if selected text is wrapped in * (and not **), unwrap it
                const isWrappedInItalicOnly = selectedText.startsWith('*') && selectedText.endsWith('*') &&
                    !(selectedText.startsWith('**') && selectedText.endsWith('**'));

                if (isWrappedInItalicOnly && selectedText.length >= 2) {
                    replacement = selectedText.slice(1, -1);
                    offset = -1;
                } else {
                    replacement = `*${selectedText || 'italic text'}*`;
                    offset = 1;
                }
            }

            const newText = text.substring(0, start) + replacement + text.substring(end);

            // Re-select logic
            setTimeout(() => {
                textarea.focus();
                if (format === 'bullet') {
                    const newCursorPos = start + replacement.length;
                    textarea.setSelectionRange(newCursorPos, newCursorPos);
                } else {
                    const newStart = start + (offset > 0 ? offset : 0);
                    const newEnd = start + (offset > 0 ? replacement.length - offset : replacement.length);
                    textarea.setSelectionRange(newStart, newEnd);
                }
            }, 0);

            return { ...prev, [field]: newText };
        });
    };

    const handleUndo = () => {
        if (undoStack.length > 0) {
            const [lastState, ...rest] = undoStack;
            setProject(lastState);
            setUndoStack(rest);
            toast.success('Undo successful', { icon: '🔄', duration: 1000 });
        }
    };

    const handleKeyDown = (e, field) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            handleUndo();
        }
    };

    const handleSave = async () => {
        if (!project.id || !project.title) {
            toast.error('Please fill at least Project ID and Title');
            return;
        }

        setIsSaving(true);
        try {
            // Upload images in the order they appear in previews
            const imageUrls = [];
            for (let i = 0; i < previews.length; i++) {
                const image = images[i];
                const fileExt = image.name.split('.').pop();
                const fileName = `${project.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('projects')
                    .upload(fileName, image);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('projects')
                    .getPublicUrl(fileName);

                imageUrls.push(publicUrl);
            }

            // Resolve cover image
            let finalCover = '';
            if (project.cover_image) {
                const coverIndex = previews.indexOf(project.cover_image);
                finalCover = coverIndex >= 0 ? imageUrls[coverIndex] : imageUrls[0] || '';
            } else {
                finalCover = imageUrls[0] || '';
            }

            // Get max order index for new project
            const { data: maxOrderData } = await supabase
                .from('projects')
                .select('order_index')
                .order('order_index', { ascending: false })
                .limit(1)
                .maybeSingle();

            const nextOrder = (maxOrderData?.order_index ?? -1) + 1;

            const { error: dbError } = await supabase
                .from('projects')
                .insert([{
                    ...project,
                    images: imageUrls,
                    cover_image: finalCover,
                    order_index: nextOrder
                }]);

            if (dbError) throw dbError;

            toast.success('Project added successfully!');
            setProject({
                id: '',
                title: '',
                category: '',
                description: '',
                projectGoal: '',
                projectGoal: '',
                tech: [],
                features: '',
                techStackDescription: '',
                developmentProcess: '',
                enabled: true,
                is_live_production: false,
                created_at: new Date().toISOString(),
                order_index: 0
            });
            setImages([]);
            setPreviews([]);
        } catch (err) {
            console.error(err);
            toast.error('Error saving project: ' + err.message);
        } finally {
            setIsSaving(false);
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
                    <p className="text-white/40 text-center mb-8 text-sm italic">Enter the secret code to continue</p>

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
                        <button
                            type="submit"
                            className="w-full py-3 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition-all cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                        >
                            Authorize
                        </button>
                    </form>
                </motion.div>
            </div>
        );
    }

    if (isLoading && isAuthorized) {
        return (
            <div className="min-h-screen pt-24 pb-10 px-4 md:px-10">
                <div className="max-w-full mx-auto animate-pulse">
                    <div className="h-3 w-48 bg-white/5 rounded-full mb-6 ml-1" />
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 p-6 rounded-lg bg-white/5 border border-white/10">
                        <div className="h-8 w-64 bg-white/10 rounded-lg" />
                        <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 w-full sm:w-auto">
                            <div className="h-10 w-full sm:w-20 bg-white/5 rounded-lg border border-white/5" />
                            <div className="h-10 w-full sm:w-32 bg-white/10 rounded-lg" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="space-y-4">
                            <div className="p-6 rounded-lg bg-white/5 border border-white/10 space-y-6">
                                <div className="h-6 w-40 bg-white/10 rounded-lg" />
                                <div className="h-32 w-full bg-white/[0.02] rounded-lg border-2 border-dashed border-white/10" />
                                <div className="grid grid-cols-4 gap-3">
                                    {[1, 2, 3, 4].map(i => <div key={i} className="aspect-video bg-white/5 rounded-lg" />)}
                                </div>
                            </div>
                            <div className="p-6 rounded-lg bg-white/5 border border-white/10 space-y-6">
                                <div className="h-6 w-40 bg-white/10 rounded-lg" />
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2"><div className="h-2 w-16 bg-white/5 rounded" /><div className="h-10 w-full bg-white/5 rounded-lg" /></div>
                                    <div className="space-y-2"><div className="h-2 w-16 bg-white/5 rounded" /><div className="h-10 w-full bg-white/5 rounded-lg" /></div>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="p-6 rounded-lg bg-white/5 border border-white/10 space-y-6">
                                <div className="h-6 w-40 bg-white/10 rounded-lg" />
                                <div className="space-y-2"><div className="h-2 w-20 bg-white/5 rounded" /><div className="h-32 w-full bg-white/5 rounded-lg" /></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-10 px-4 md:px-10">
            <div className="max-w-full mx-auto">
                <div className="flex items-center gap-3 text-white/40 text-[10px] uppercase tracking-widest font-bold mb-6 ml-1">
                    <Link to="/" className="hover:text-white transition-colors">Portfolio</Link>
                    <span>/</span>
                    <Link to="/admin" className="hover:text-white transition-colors">Dashboard</Link>
                    <span>/</span>
                    <Link to="/admin/manage-project" className="hover:text-white transition-colors">Manage Projects</Link>
                    <span>/</span>
                    <span className="text-white/60">Create</span>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 p-6 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xl">
                    <div className="flex items-center gap-6">
                        <h1 className="text-xl sm:text-2xl font-bold text-white">Project Creator</h1>
                    </div>

                    <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 w-full sm:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setProject({ ...project, is_live_production: !project.is_live_production })}
                            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-bold transition-all border cursor-pointer ${project.is_live_production ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/5 text-white/40 border-white/10'}`}
                        >
                            <RiCheckLine className={project.is_live_production ? 'text-green-400' : 'text-white/40'} />
                            Live Production
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setProject({ ...project, enabled: !project.enabled })}
                            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-bold transition-all border cursor-pointer ${project.enabled ? 'bg-white/10 text-white border-white/20' : 'bg-white/5 text-white/40 border-white/10'}`}
                        >
                            {project.enabled ? <RiEyeLine /> : <RiEyeOffLine />}
                            {project.enabled ? 'Active' : 'Draft'}
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={handleSave}
                            disabled={isSaving}
                            className="px-6 py-3 rounded-lg bg-orange-500 text-white text-xs font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                        >
                            {isSaving ? <RiLoader4Line className="animate-spin" /> : <RiSave3Line />}
                            {isSaving ? 'Saving...' : 'Publish'}
                        </motion.button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Left Column: Core Data */}
                    <div className="space-y-4">
                        {/* Media Section (First) */}
                        <div className="p-6 rounded-lg bg-white/5 border border-white/10 space-y-4">
                            <h2 className="text-lg font-black text-white flex items-center gap-2 mb-2">
                                <span className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center text-xs text-orange-500">01</span>
                                Portfolios & Media
                            </h2>

                            <div className="space-y-1">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Upload Assets</label>
                                <div
                                    onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                                    onDragLeave={() => setIsDragActive(false)}
                                    onDrop={() => setIsDragActive(false)}
                                    className={`relative group/upload border-2 border-dashed rounded-lg p-8 transition-all text-center 
                                    ${isDragActive ? 'border-orange-500/50 bg-orange-500/10 scale-[1.01] shadow-[0_0_30px_rgba(249,115,22,0.1)]' : 'border-white/10 hover:border-orange-500/20 bg-white/[0.02]'}`}
                                >
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="space-y-3">
                                        <div className="mx-auto w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center group-hover/upload:bg-orange-500/20 transition-colors">
                                            <RiImageAddLine className="text-orange-500/40 group-hover/upload:text-orange-500 transition-colors" size={28} />
                                        </div>
                                        <div>
                                            <p className="text-white/80 font-bold text-sm">Drop images here</p>
                                            <p className="text-white/40 text-[10px] mt-1">Select multiple high-quality showcase images</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {previews.length > 0 && (
                                <DragDropContext onDragEnd={onDragEnd}>
                                    <Droppable droppableId="images" direction="horizontal">
                                        {(provided) => (
                                            <div
                                                {...provided.droppableProps}
                                                ref={provided.innerRef}
                                                className="grid grid-cols-3 md:grid-cols-4 gap-2 md:gap-3 pt-2"
                                            >
                                                {previews.map((img, i) => (
                                                    <Draggable key={img} draggableId={img} index={i}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className={`relative aspect-video rounded-lg overflow-hidden border group/img transition-all ${snapshot.isDragging ? 'z-50 ring-2 ring-white border-white scale-105 shadow-2xl' : 'border-white/10'}`}
                                                            >
                                                                <img src={img} alt="" className="w-full h-full object-cover" />
                                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col justify-between p-2">
                                                                    <div className="flex justify-between items-start">
                                                                        <button
                                                                            onClick={() => setAsCover(img)}
                                                                            className={`p-1.5 rounded-lg backdrop-blur-md transition-all cursor-pointer ${project.cover_image === img ? 'bg-yellow-500 text-white' : 'bg-black/60 text-white/60 hover:text-white'}`}
                                                                            title="Set as Cover"
                                                                        >
                                                                            {project.cover_image === img ? <RiStarFill size={14} /> : <RiStarLine size={14} />}
                                                                        </button>
                                                                        <button onClick={() => removeImage(i)} className="p-1.5 rounded-lg bg-red-500/80 text-white hover:bg-red-500 transition-colors cursor-pointer">
                                                                            <RiCloseLine size={14} />
                                                                        </button>
                                                                    </div>
                                                                    <div className="flex justify-center">
                                                                        <RiDraggable className="text-white/40 group-hover/img:text-white transition-colors" size={20} />
                                                                    </div>
                                                                </div>
                                                                {project.cover_image === img && (
                                                                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-yellow-500 text-black text-[8px] font-black uppercase tracking-widest pointer-events-none">Cover</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            )}

                            {/* Aspect Ratio Selector */}
                            <div className="space-y-1 mt-4 relative">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Image Aspect Ratio</label>
                                <motion.button
                                    type="button"
                                    onClick={() => setAspectOpen(!aspectOpen)}
                                    whileTap={{ scale: 0.98 }}
                                    className={`w-full px-4 py-2.5 rounded-lg bg-white/5 border text-sm focus:outline-none transition-all duration-200 flex items-center justify-between cursor-pointer ${aspectOpen ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/10 hover:border-orange-500/20'}`}
                                >
                                    <span className={project.aspect_ratio ? 'text-white' : 'text-white/30'}>
                                        {ASPECT_RATIO_OPTIONS.find(opt => opt.value === project.aspect_ratio)?.label || 'Standard (16:10)'}
                                    </span>
                                    <motion.span animate={{ rotate: aspectOpen ? 180 : 0 }} transition={{ duration: 0.2, ease: 'easeInOut' }}>
                                        <RiArrowDownSLine className="text-white/40" size={18} />
                                    </motion.span>
                                </motion.button>
                                <AnimatePresence>
                                    {aspectOpen && (
                                        <>
                                            <div className="fixed inset-0 z-30" onClick={() => setAspectOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                                                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                                className="absolute top-full left-0 right-0 mt-1 z-40 rounded-lg bg-[#0d0d0d] backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40 p-1 max-h-[240px] overflow-y-auto"
                                                style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}
                                            >
                                                {ASPECT_RATIO_OPTIONS.map((option, i) => (
                                                    <motion.button
                                                        key={option.value}
                                                        type="button"
                                                        initial={{ opacity: 0, x: -8 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: i * 0.03, duration: 0.15 }}
                                                        onClick={() => {
                                                            setProject({ ...project, aspect_ratio: option.value });
                                                            setAspectOpen(false);
                                                        }}
                                                        className={`w-full px-3.5 py-2 text-sm text-left flex items-center justify-between rounded-md transition-all duration-150 cursor-pointer ${project.aspect_ratio === option.value
                                                            ? 'bg-orange-500 text-white'
                                                            : 'text-white/50 hover:bg-orange-500/10 hover:text-white'
                                                            }`}
                                                    >
                                                        {option.label}
                                                        {project.aspect_ratio === option.value && (
                                                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
                                                                <RiCheckLine size={14} className="text-white/50" />
                                                            </motion.span>
                                                        )}
                                                    </motion.button>
                                                ))}
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* General Info */}
                        <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-4">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
                                <span className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center text-xs text-orange-500">02</span>
                                General Details
                            </h2>

                            <div className="border-t border-white/5"></div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Slug (URL)</label>
                                    <input
                                        type="text"
                                        value={project.id}
                                        onChange={(e) => setProject({ ...project, id: e.target.value })}
                                        placeholder="project-slug"
                                        className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 transition-all"
                                    />
                                </div>
                                <CustomCalendar
                                    label="Creation Date"
                                    value={project.created_at}
                                    onChange={(date) => setProject({ ...project, created_at: date })}
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Project Name</label>
                                    <input
                                        type="text"
                                        value={project.title}
                                        onChange={(e) => setProject({ ...project, title: e.target.value })}
                                        placeholder="Project Title"
                                        className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 transition-all"
                                    />
                                </div>
                                <div className="space-y-1 relative">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Project Category</label>
                                    <motion.button
                                        type="button"
                                        onClick={() => setCategoryOpen(!categoryOpen)}
                                        whileTap={{ scale: 0.98 }}
                                        className={`w-full px-4 py-2.5 rounded-lg bg-white/5 border text-sm focus:outline-none transition-all duration-200 flex items-center justify-between cursor-pointer ${categoryOpen ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/10 hover:border-orange-500/20'}`}
                                    >
                                        <span className={project.category ? 'text-white' : 'text-white/30'}>
                                            {project.category || 'Select category'}
                                        </span>
                                        <motion.span animate={{ rotate: categoryOpen ? 180 : 0 }} transition={{ duration: 0.2, ease: 'easeInOut' }}>
                                            <RiArrowDownSLine className="text-white/40" size={18} />
                                        </motion.span>
                                    </motion.button>
                                    <AnimatePresence>
                                        {categoryOpen && (
                                            <>
                                                <div className="fixed inset-0 z-30" onClick={() => setCategoryOpen(false)} />
                                                <motion.div
                                                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                                                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                                    className="absolute top-full left-0 right-0 mt-1 z-40 rounded-lg bg-[#0d0d0d] backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40 p-1 max-h-[240px] overflow-y-auto"
                                                    style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}
                                                >
                                                    {CATEGORY_OPTIONS.map((option, i) => (
                                                        <motion.button
                                                            key={option}
                                                            type="button"
                                                            initial={{ opacity: 0, x: -8 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: i * 0.03, duration: 0.15 }}
                                                            onClick={() => {
                                                                setProject({ ...project, category: option });
                                                                setCategoryOpen(false);
                                                            }}
                                                            className={`w-full px-3.5 py-2 text-sm text-left flex items-center justify-between rounded-md transition-all duration-150 cursor-pointer ${project.category === option
                                                                ? 'bg-orange-500 text-white'
                                                                : 'text-white/50 hover:bg-orange-500/10 hover:text-white'
                                                                }`}
                                                        >
                                                            {option}
                                                            {project.category === option && (
                                                                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
                                                                    <RiCheckLine size={14} className="text-white/50" />
                                                                </motion.span>
                                                            )}
                                                        </motion.button>
                                                    ))}
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* Custom Category Input */}
                            {(project.category === 'Other' || !CATEGORY_OPTIONS.includes(project.category)) && project.category !== '' && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-1"
                                >
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Custom Category Name</label>
                                    <input
                                        type="text"
                                        value={project.category === 'Other' ? '' : project.category}
                                        onChange={(e) => setProject({ ...project, category: e.target.value })}
                                        placeholder="Enter custom category..."
                                        className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 transition-all"
                                    />
                                </motion.div>
                            )}

                            {/* Technologies */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Technologies</label>
                                <div className="min-h-[42px] p-1 rounded-lg bg-white/5 border border-white/10 focus-within:border-orange-500/50 focus-within:bg-orange-500/5 transition-all flex flex-wrap gap-2">
                                    {project.tech.map((t, i) => (
                                        <span key={i} className="px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[11px] font-medium flex items-center gap-1.5 hover:bg-orange-500/20 transition-colors">
                                            {t}
                                            <RiCloseLine onClick={() => removeListItem('tech', i)} className="cursor-pointer hover:text-red-400 transition-colors" />
                                        </span>
                                    ))}
                                    <input
                                        type="text"
                                        value={techInput}
                                        onChange={(e) => setTechInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                addListItem('tech', techInput, setTechInput);
                                            } else if (e.key === 'Backspace' && !techInput && project.tech.length > 0) {
                                                removeListItem('tech', project.tech.length - 1);
                                            }
                                        }}
                                        placeholder={project.tech.length === 0 ? "Add tech..." : ""}
                                        className="flex-1 min-w-[120px] bg-transparent border-none text-white text-sm px-3 py-1.5 focus:outline-none"
                                    />
                                </div>
                            </div>


                        </div>
                    </div>

                    {/* Right Column: Technical & Media */}
                    <div className="space-y-4">
                        {/* Storytelling */}
                        <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-4">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
                                <span className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center text-xs text-orange-500">03</span>
                                Project Story
                            </h2>

                            <div className="border-t border-white/5"></div>

                            {/* Short Description */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Short Description</label>
                                    <div className="flex gap-2">
                                        <button onClick={handleUndo} disabled={undoStack.length === 0} className={`p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] flex items-center gap-1 transition-all ${undoStack.length > 0 ? 'text-white/40 hover:text-white hover:bg-white/10 cursor-pointer' : 'text-white/10 cursor-not-allowed'}`} title="Undo (Ctrl+Z)">
                                            <RiRestartLine size={12} /> Undo
                                        </button>
                                        <button onClick={() => insertFormat('description', 'bold')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiBold size={12} /> Bold
                                        </button>
                                        <button onClick={() => insertFormat('description', 'italic')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiItalic size={12} /> Italic
                                        </button>
                                        <button onClick={() => insertFormat('description', 'bullet')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiListCheck size={12} /> Bullet
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    id="description"
                                    rows={4}
                                    value={project.description}
                                    onChange={(e) => setProject({ ...project, description: e.target.value })}
                                    onKeyDown={(e) => handleKeyDown(e, 'description')}
                                    placeholder="Describe the creative vision and marketing impact of this project..."
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 resize-none transition-all leading-relaxed"
                                />
                            </div>

                            {/* The Goal */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">The Goal</label>
                                    <div className="flex gap-2">
                                        <button onClick={handleUndo} disabled={undoStack.length === 0} className={`p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] flex items-center gap-1 transition-all ${undoStack.length > 0 ? 'text-white/40 hover:text-white hover:bg-white/10 cursor-pointer' : 'text-white/10 cursor-not-allowed'}`} title="Undo (Ctrl+Z)">
                                            <RiRestartLine size={12} /> Undo
                                        </button>
                                        <button onClick={() => insertFormat('projectGoal', 'bold')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiBold size={12} /> Bold
                                        </button>
                                        <button onClick={() => insertFormat('projectGoal', 'italic')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiItalic size={12} /> Italic
                                        </button>
                                        <button onClick={() => insertFormat('projectGoal', 'bullet')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiListCheck size={12} /> Bullet
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    id="projectGoal"
                                    rows={3}
                                    value={project.projectGoal}
                                    onChange={(e) => setProject({ ...project, projectGoal: e.target.value })}
                                    onKeyDown={(e) => handleKeyDown(e, 'projectGoal')}
                                    placeholder="What was the marketing objective or brand goal?"
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 resize-none transition-all"
                                />
                            </div>

                            {/* Process */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Process</label>
                                    <div className="flex gap-2">
                                        <button onClick={handleUndo} disabled={undoStack.length === 0} className={`p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] flex items-center gap-1 transition-all ${undoStack.length > 0 ? 'text-white/40 hover:text-white hover:bg-white/10 cursor-pointer' : 'text-white/10 cursor-not-allowed'}`} title="Undo (Ctrl+Z)">
                                            <RiRestartLine size={12} /> Undo
                                        </button>
                                        <button onClick={() => insertFormat('developmentProcess', 'bold')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiBold size={12} /> Bold
                                        </button>
                                        <button onClick={() => insertFormat('developmentProcess', 'italic')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiItalic size={12} /> Italic
                                        </button>
                                        <button onClick={() => insertFormat('developmentProcess', 'bullet')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiListCheck size={12} /> Bullet
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    id="developmentProcess"
                                    rows={3}
                                    value={project.developmentProcess}
                                    onChange={(e) => setProject({ ...project, developmentProcess: e.target.value })}
                                    onKeyDown={(e) => handleKeyDown(e, 'developmentProcess')}
                                    placeholder="Describe your design workflow (from brief to final post)..."
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 resize-none transition-all"
                                />
                            </div>

                            {/* Tech Stack Description */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Tech Stack Description</label>
                                    <div className="flex gap-2">
                                        <button onClick={handleUndo} disabled={undoStack.length === 0} className={`p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] flex items-center gap-1 transition-all ${undoStack.length > 0 ? 'text-white/40 hover:text-white hover:bg-white/10 cursor-pointer' : 'text-white/10 cursor-not-allowed'}`} title="Undo (Ctrl+Z)">
                                            <RiRestartLine size={12} /> Undo
                                        </button>
                                        <button onClick={() => insertFormat('techStackDescription', 'bold')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiBold size={12} /> Bold
                                        </button>
                                        <button onClick={() => insertFormat('techStackDescription', 'italic')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiItalic size={12} /> Italic
                                        </button>
                                        <button onClick={() => insertFormat('techStackDescription', 'bullet')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiListCheck size={12} /> Bullet
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    id="techStackDescription"
                                    rows={3}
                                    value={project.techStackDescription}
                                    onChange={(e) => setProject({ ...project, techStackDescription: e.target.value })}
                                    onKeyDown={(e) => handleKeyDown(e, 'techStackDescription')}
                                    placeholder="List tools used (Canva, Photoshop, etc.) and specific assets..."
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 resize-none transition-all"
                                />
                            </div>

                            {/* Key Features */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">Key Features</label>
                                    <div className="flex gap-2">
                                        <button onClick={handleUndo} disabled={undoStack.length === 0} className={`p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] flex items-center gap-1 transition-all ${undoStack.length > 0 ? 'text-white/40 hover:text-white hover:bg-white/10 cursor-pointer' : 'text-white/10 cursor-not-allowed'}`} title="Undo (Ctrl+Z)">
                                            <RiRestartLine size={12} /> Undo
                                        </button>
                                        <button onClick={() => insertFormat('features', 'bold')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiBold size={12} /> Bold
                                        </button>
                                        <button onClick={() => insertFormat('features', 'italic')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiItalic size={12} /> Italic
                                        </button>
                                        <button onClick={() => insertFormat('features', 'bullet')} className="p-1 px-2 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1 cursor-pointer">
                                            <RiListCheck size={12} /> Bullet
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    id="features"
                                    rows={3}
                                    value={project.features}
                                    onChange={(e) => setProject({ ...project, features: e.target.value })}
                                    onKeyDown={(e) => handleKeyDown(e, 'features')}
                                    placeholder="List key elements like engagement rates, visual style, or reach..."
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 resize-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
