import { Link } from 'react-router-dom';

const FloatingList = ({ companies, isYmcaOnly, onToggle }) => {
    const filtered = isYmcaOnly
        ? companies.filter((c) => !c.is_off_campus)
        : companies;

    return (
        <div className="fixed right-0 top-0 h-full w-64 bg-white shadow-xl overflow-y-auto z-50">
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-3">Companies</h2>

                {/* YMCA Toggle */}
                <label className="flex items-center gap-2 cursor-pointer">
                    <div className="relative">
                        <input
                            type="checkbox"
                            checked={isYmcaOnly}
                            onChange={onToggle}
                            className="sr-only peer"
                        />
                        <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-blue-500 transition-colors"></div>
                        <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow peer-checked:translate-x-5 transition-transform"></div>
                    </div>
                    <span className="text-sm text-gray-600">YMCA Only</span>
                </label>
            </div>

            {/* Company List */}
            <ul className="p-2">
                {filtered.map((company) => {
                    // KEY FIX: off-campus → split layout page, on-campus → round page
                    const path = company.is_off_campus
                        ? `/off-campus/${company._id}`
                        : `/company/${company._id}`;
                    return (
                        <li key={company._id}>
                            <Link
                                to={path}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
                            >
                                <span className="text-base">{company.icon || '🏢'}</span>
                                <span className="text-sm font-medium flex-1">{company.name}</span>
                                {!company.is_off_campus && (
                                    <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                                        YMCA
                                    </span>
                                )}
                                {company.is_off_campus && (
                                    <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                                        Off
                                    </span>
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default FloatingList;
