import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import { AdvertData, getAdvertList } from "./service/advert";

const AdvertListPage: React.FC = () => {
  const navigate = useNavigate();
  const [adverts, setAdverts] = useState<AdvertData[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [userIdFilter, setUserIdFilter] = useState("");

  const fetchAdverts = async (currentPage: number = 1, resetList: boolean = false) => {
    setLoading(true);
    try {
      const result = await getAdvertList(currentPage, filter, userIdFilter, dateFilter);
      console.log(result)
      if (resetList) {
        setAdverts(result.contents);
      } else {
        setAdverts(prev => [...prev, ...result.contents]);
      }
      
      setHasMore(result.hasMore);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch adverts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchAdverts(1, true);
  }, [filter, dateFilter, userIdFilter]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchAdverts(nextPage, false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "text-green-600 bg-green-100";
      case "Declined": return "text-red-600 bg-red-100";
      case "In-Review": return "text-yellow-600 bg-yellow-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    
    // Handle Firestore timestamp
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleDateString();
    }
    
    // Handle regular date string
    return new Date(timestamp).toLocaleDateString();
  };

  const clearFilters = () => {
    setFilter("");
    setDateFilter("");
    setUserIdFilter("");
  };

  return (
    <div>
      <Navbar />
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Advert Management</h1>
          <Button
            onClick={() => window.location.reload()}
            text="Refresh"
            className="bg-blue-600 hover:bg-blue-700"
          />
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h2 className="text-lg font-semibold mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="">All Statuses</option>
                <option value="in-review">In Review</option>
                <option value="approved">Approved</option>
                <option value="declined">Declined</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                User ID
              </label>
              <input
                type="text"
                value={userIdFilter}
                onChange={(e) => setUserIdFilter(e.target.value)}
                placeholder="Enter user ID"
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div className="flex items-end">
              <Button
                onClick={clearFilters}
                text="Clear Filters"
                className="bg-gray-500 hover:bg-gray-600 w-full"
              />
            </div>
          </div>
        </div>

        {/* Adverts List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {adverts.length === 0 && !loading ? (
            <div className="p-8 text-center text-gray-500">
              No adverts found. Try adjusting your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount (₦)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {adverts.map((advert) => (
                    <tr key={advert.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {advert.title}
                        </div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {advert.description}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {advert.customer}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {advert.advertCategory}
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(advert.status)}`}>
                          {advert.status}
                        </span>
                        {advert.isClosed && (
                          <span className="block mt-1 text-xs text-gray-500">
                            (Closed)
                          </span>
                        )}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₦{advert.nairaAmount.toLocaleString()}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {advert.days} days
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(advert.created)}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Button
                          onClick={() => navigate(`/admin/advert/${advert.id}`)}
                          text="View"
                          className="bg-indigo-600 hover:bg-indigo-700 text-sm px-3 py-1"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Load More Button */}
          {hasMore && adverts.length > 0 && (
            <div className="p-4 border-t border-gray-200 text-center">
              <Button
                onClick={handleLoadMore}
                text="Load More"
                disable={loading}
                isLoading={loading}
                className="bg-gray-600 hover:bg-gray-700"
              />
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-gray-900">
              {adverts.filter(a => a.status === "In-Review").length}
            </div>
            <div className="text-sm text-gray-600">Pending Review</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-green-600">
              {adverts.filter(a => a.status === "Approved").length}
            </div>
            <div className="text-sm text-gray-600">Approved</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-red-600">
              {adverts.filter(a => a.status === "Declined").length}
            </div>
            <div className="text-sm text-gray-600">Declined</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-blue-600">
              {adverts.filter(a => a.status === "Approved" && !a.isClosed).length}
            </div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvertListPage;