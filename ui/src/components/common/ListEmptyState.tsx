import React from 'react';

export interface ListEmptyStateAction {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'link';
    icon?: React.ReactNode;
}

interface ListEmptyStateProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: ListEmptyStateAction;
}

const ListEmptyState: React.FC<ListEmptyStateProps> = ({ icon, title, description, action }) => (
    <div className="rounded-3xl py-20 px-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-50 rounded-full mb-5 text-slate-400">
            {icon}
        </div>
        <h3 className="text-xl font-black text-slate-800">{title}</h3>
        <p className="mt-2 text-slate-500 max-w-md mx-auto text-sm leading-relaxed">{description}</p>
        {action && (
            action.variant === 'link' ? (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="mt-6 text-sm font-semibold text-cyan-600 hover:underline"
                >
                    {action.label}
                </button>
            ) : (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-[#083287] transition-colors"
                >
                    {action.label}
                    {action.icon}
                </button>
            )
        )}
    </div>
);

export default ListEmptyState;
