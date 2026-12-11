
import { Bell, Search, User } from "lucide-react";
import CurrencyBadge from "./CurrencyBadge";

export const Navbar = () => {
    return (
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10">

            {/* Search Input */}
            <div className="relative w-80">
                <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={17}
                />

                <input
                    type="text"
                    placeholder="Search transactions, UPI IDs, tags..."
                    className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            {/* Right Controls */}
            <div className="flex items-center space-x-4">
                <CurrencyBadge />

                <button
                    type="button"
                    className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    aria-label="Notifications"
                >
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
                </button>

                <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-xs border border-blue-200">
                        <User size={16} />
                    </div>

                    <div className="hidden md:block text-left leading-tight">
                        <p className="text-sm font-medium text-slate-800">
                            Admin User
                        </p>

                        <p className="text-xs text-slate-400">
                            admin@fintrack.local
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
