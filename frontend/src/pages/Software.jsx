import React, { useState, useEffect } from 'react';
import { Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

const PLANS_URL = '/api/software/plans';

const Software = () => {
    // Use cached data when available so revisits don't show a spinner
    const cached = api.peek(PLANS_URL);
    const [softwares, setSoftwares] = useState(() => (cached?.success ? cached.data : []));
    const [loading, setLoading] = useState(!cached?.success);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        // api.get retries with backoff, so a backend still starting up does not fail the page
        api.get(PLANS_URL)
            .then((data) => {
                if (cancelled) return;
                if (data.success) {
                    setSoftwares(data.data);
                    setError(null);
                } else {
                    setError('Failed to fetch software products');
                }
            })
            .catch((err) => {
                if (cancelled) return;
                setError('Error connecting to the server');
                console.error(err);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return (
            <div className="pt-32 pb-20 flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="pt-32 pb-20 text-center text-red-400">
                {error}
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
            <div className="container mx-auto">
                {/* PAGE HEADER */}
                <div className="text-center mb-16">
                    <h1 className="text-5xl md:text-6xl font-bold mb-4">
                        <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
                            Our Software
                        </span>
                    </h1>
                    <p className="text-emerald-100/70 text-lg max-w-2xl mx-auto">
                        Powerful tools designed to enhance your trading experience and analysis capabilities.
                    </p>
                </div>

                {/* SOFTWARE GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
                    {softwares.map((sw) => (
                        <div
                            key={sw._id}
                            className="group bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-800/60 rounded-2xl overflow-hidden hover:border-lime-400/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20"
                        >
                            {/* IMAGE */}
                            <div className="relative h-64 overflow-hidden">
                                <img
                                    src={sw.image || '/placeholder-software.jpg'}
                                    alt={sw.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />

                                <div className="absolute bottom-4 left-4">
                                    <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-lime-300 rounded-lg flex items-center justify-center">
                                        <Monitor size={20} className="text-emerald-950" />
                                    </div>
                                </div>
                            </div>

                            {/* CONTENT */}
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/40 rounded-full text-lime-300 text-xs font-medium">
                                        {sw.status === 'published' ? 'Active' : 'Draft'}
                                    </span>
                                </div>

                                {/* TITLE */}
                                <h3 className="text-2xl font-bold mb-2 text-white group-hover:text-lime-300 transition-colors">
                                    {sw.title}
                                </h3>

                                {/* DESCRIPTION */}
                                <p className="text-emerald-100/70 text-sm mb-4 line-clamp-2">
                                    {sw.description}
                                </p>

                                {/* FEATURES */}
                                {sw.features && sw.features.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-emerald-100/80 text-sm mb-2">Key Highlights:</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {sw.features.slice(0, 4).map((feature, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center space-x-1.5 text-xs text-emerald-50/80"
                                                >
                                                    <div className="w-1.5 h-1.5 bg-lime-300 rounded-full" />
                                                    <span>{feature}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* BUTTONS */}
                                <div className="flex items-center justify-end pt-4 border-t border-emerald-800/60">
                                    <Link
                                        to={`/software/${sw._id}`}
                                        className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 rounded-lg font-semibold text-sm hover:scale-105"
                                    >
                                        View Plans
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Software;
