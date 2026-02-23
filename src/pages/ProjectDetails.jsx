import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RiArrowLeftLine, RiArrowRightUpLine, RiGithubLine, RiArrowRightLine, RiCheckboxCircleLine, RiCodeBoxLine, RiLightbulbFlashLine } from 'react-icons/ri';
import { supabase } from '../supabase';
import ShinyText from '../components/ShinyText/ShinyText';

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);

        const fetchProject = async () => {
            // Check Supabase first
            try {
                const { data, error } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (data) {
                    // If project is explicitly disabled, don't show it
                    if (data.enabled === false) {
                        setProject(null);
                        setLoading(false);
                        return;
                    }

                    setProject(data);
                    if (data.images?.length > 0) setActiveImage(data.images[0]);
                    setLoading(false);

                    // Increment View Counter
                    const viewedProjects = JSON.parse(sessionStorage.getItem('viewed_projects') || '[]');
                    if (!viewedProjects.includes(id)) {
                        const { error: rpcError } = await supabase.rpc('increment_views_count', { project_id: id });

                        if (rpcError) {
                            console.error('RPC Error:', rpcError);
                            // 2. Fallback to manual update
                            await supabase
                                .from('projects')
                                .update({ views_count: (data.views_count || 0) + 1 })
                                .eq('id', id);
                        }

                        sessionStorage.setItem('viewed_projects', JSON.stringify([...viewedProjects, id]));
                    } else {
                    }
                    return;
                }
            } catch (error) {
                console.error("Error fetching dynamic project:", error);
            }

            setLoading(false);
        };

        fetchProject();
    }, [id]);

    const handleNext = () => {
        if (!project?.images) return;
        const currentIndex = project.images.indexOf(activeImage);
        const nextIndex = (currentIndex + 1) % project.images.length;
        setActiveImage(project.images[nextIndex]);
    };

    const handlePrev = () => {
        if (!project?.images) return;
        const currentIndex = project.images.indexOf(activeImage);
        const prevIndex = (currentIndex - 1 + project.images.length) % project.images.length;
        setActiveImage(project.images[prevIndex]);
    };

    const renderFormattedText = (text) => {
        if (!text || typeof text !== 'string') return text;

        // Split by bold (**text**) and italic (*text*) patterns
        // Note: we use a regex that captures the delimiters so they remain in the split array
        const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);

        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return (
                    <strong key={i} className="font-bold text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]">
                        {part.slice(2, -2)}
                    </strong>
                );
            }
            if (part.startsWith('*') && part.endsWith('*')) {
                return (
                    <em key={i} className="italic text-white/90">
                        {part.slice(1, -1)}
                    </em>
                );
            }
            return part;
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-24 px-4 md:px-6 bg-[#030303]">
                <div className="max-w-7xl mx-auto animate-pulse">
                    {/* Skeleton Back Button */}
                    <div className="h-4 w-32 bg-white/5 rounded mb-8" />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
                        {/* Skeleton Images */}
                        <div className="space-y-6">
                            <div className="aspect-[16/10] bg-white/5 rounded-lg border border-white/10" />
                            <div className="flex gap-4">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="w-24 h-16 bg-white/5 rounded-lg border border-white/10" />
                                ))}
                            </div>
                        </div>

                        {/* Skeleton Content */}
                        <div className="space-y-6">
                            <div className="flex gap-2">
                                <div className="h-6 w-24 bg-white/5 rounded-full border border-white/10" />
                            </div>
                            <div className="h-10 w-3/4 bg-white/5 rounded-lg" />
                            <div className="flex gap-2">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-6 w-16 bg-white/5 rounded-lg border border-white/10" />
                                ))}
                            </div>
                            <div className="space-y-3">
                                <div className="h-4 w-full bg-white/5 rounded" />
                                <div className="h-4 w-full bg-white/5 rounded" />
                                <div className="h-4 w-2/3 bg-white/5 rounded" />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <div className="h-12 w-40 bg-white/5 rounded-lg" />
                                <div className="h-12 w-40 bg-white/5 rounded-lg" />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-white/5 my-10" />

                    {/* Skeleton Grid */}
                    <div className="grid md:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-60 bg-white/5 rounded-lg border border-white/10" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Project Not Found</h2>
                    <Link to="/" className="text-blue-400 hover:text-blue-300">
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 px-4 md:px-6 relative overflow-hidden">
            {/* Background & Ambient Animation */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.4, 0.3] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-orange-500/[0.05] blur-[120px] rounded-full"
                />
                <div className="absolute inset-0">
                    {[...Array(15)].map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 0 }}
                            animate={{
                                opacity: [0, 0.3, 0],
                                y: [0, -60, 0],
                                x: [0, Math.random() * 40 - 20, 0]
                            }}
                            transition={{
                                duration: Math.random() * 10 + 15,
                                repeat: Infinity,
                                delay: Math.random() * 5,
                                ease: "easeInOut"
                            }}
                            className="absolute rounded-full bg-white/20 blur-[1px]"
                            style={{
                                top: `${Math.random() * 100}%`,
                                left: `${Math.random() * 100}%`,
                                width: `${Math.random() * 3 + 1}px`,
                                height: `${Math.random() * 3 + 1}px`,
                            }}
                        />
                    ))}
                </div>
            </div>
            <div className="max-w-7xl mx-auto">
                {/* Back Button */}
                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8 group cursor-pointer"
                >
                    <RiArrowLeftLine className="group-hover:-translate-x-1 transition-transform" />
                    Back
                </button>

                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12"
                >
                    {/* Project Images */}
                    <div className="space-y-6 w-full">
                        <div className="w-full rounded-lg overflow-hidden border border-white/10 bg-white/5 relative group aspect-[16/10] shadow-2xl shadow-black/50">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={activeImage}
                                    src={activeImage}
                                    alt={project.title}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.4 }}
                                    className="absolute inset-0 w-full h-full object-cover"
                                />
                            </AnimatePresence>

                            {/* Navigation Arrows */}
                            {project.images && project.images.length > 1 && (
                                <>
                                    <button
                                        onClick={handlePrev}
                                        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white/70 hover:text-white hover:bg-black/70 transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 backdrop-blur-sm z-10 cursor-pointer"                                    >
                                        <RiArrowLeftLine size={24} />
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white/70 hover:text-white hover:bg-black/70 transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 backdrop-blur-sm z-10 cursor-pointer"
                                    >
                                        <RiArrowRightLine size={24} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {project.images && project.images.length > 1 && (
                            <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-none w-full max-w-full">
                                {project.images.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setActiveImage(img)}
                                        className={`relative flex-shrink-0 w-20 md:w-24 h-14 md:h-16 rounded-lg overflow-hidden border transition-all cursor-pointer ${activeImage === img ? 'border-orange-500 opacity-100 ring-2 ring-orange-500/50 scale-105' : 'border-white/10 opacity-60 hover:opacity-100'
                                            }`}
                                    >
                                        <img src={img} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Project Info */}
                    <div className="space-y-6 md:space-y-6">
                        <div>
                            {/* Category Badge */}
                            <div className="flex items-center gap-3 mb-3">
                                <span className="px-3 py-1 bg-orange-500/10 text-orange-400 rounded-full text-xs font-semibold uppercase tracking-wider border border-orange-500/20">
                                    {project.category}
                                </span>
                                {project.is_live_production && (
                                    <span className="px-3 py-1 bg-orange-500 text-white rounded-full text-xs font-bold uppercase tracking-wider border border-orange-400 animate-pulse shadow-[0_0_15px_rgba(249,115,22,0.3)]">
                                        Live Production
                                    </span>
                                )}
                            </div>

                            <h1 className="text-2xl md:text-4xl font-bold text-white mb-4 leading-tight">
                                {project.title}
                            </h1>
                            <div className="flex flex-wrap gap-2">
                                {project.tech.map((t, i) => (
                                    <span
                                        key={i}
                                        className="px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-xs md:text-xs text-white/80"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="text-white/80 text-sm md:text-md leading-relaxed space-y-4">
                            <p className="text-sm md:text-md whitespace-pre-wrap">{renderFormattedText(project.description)}</p>
                            <p className="text-white/60 text-sm md:text-md italic pl-4 border-l-2 border-white/20 whitespace-pre-wrap">
                                {renderFormattedText(project.projectGoal) || "This project showcases modern development practices, focusing on performance, accessibility, and user experience. It functions as a comprehensive solution solving real-world problems."}
                            </p>
                        </div>


                    </div>
                </motion.div>

                {/* Separator */}
                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-10" />


                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{
                        hidden: { opacity: 0 },
                        visible: {
                            opacity: 1,
                            transition: {
                                staggerChildren: 0.2
                            }
                        }
                    }}
                    className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
                >


                    <motion.div
                        variants={{
                            hidden: { opacity: 0, y: 20 },
                            visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
                        }}
                        className="bg-white/[0.03] p-5 md:p-6 rounded-lg border border-white/10 hover:border-white/20 transition-all duration-500 group relative overflow-hidden w-full max-w-2xl mx-auto"
                    >
                        {/* Accent glow */}
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-2.5 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <RiLightbulbFlashLine className="text-orange-500" size={20} />
                            </div>
                            <div>
                                <h3 className="text-base md:text-lg font-bold text-white">My Process</h3>
                                <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">How I built it</p>
                            </div>
                        </div>

                        {project.developmentProcess ? (
                            <div className="space-y-3 pt-3 border-t border-white/5">
                                {project.developmentProcess.split('\n').filter(line => line.trim()).map((step, index) => (
                                    <div key={index} className="flex items-start gap-3 group/step">
                                        <div className="flex flex-col items-center flex-shrink-0">
                                            <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[9px] font-black text-white/30 group-hover/step:bg-white/15 group-hover/step:border-white/20 group-hover/step:text-white transition-all">
                                                {index + 1}
                                            </div>
                                            {index < project.developmentProcess.split('\n').filter(l => l.trim()).length - 1 && (
                                                <div className="w-px h-3 bg-white/5 mt-1" />
                                            )}
                                        </div>
                                        <p className="text-white/60 text-xs leading-relaxed group-hover/step:text-white/80 transition-colors -mt-0.5">
                                            {renderFormattedText(step.replace(/^[•\-\d.)\s]+/, '').trim())}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-white/50 text-xs leading-relaxed pt-3 border-t border-white/5">
                                Followed agile methodologies with continuous integration and deployment pipelines to ensure high code quality.
                            </p>
                        )}
                    </motion.div>
                </motion.div>



            </div>
        </div>
    );
};

export default ProjectDetails;
