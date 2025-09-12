import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import { baseURL } from "../firebase";
import { getCookies } from "../FrontOffice/Services/getUser";
import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import { useNavigate } from "react-router-dom";
import { TimestampDate } from "timestamp-date";
import { reportData, ServiceItem } from "../Types/userInterface";
import { BsSearch, BsViewList } from "react-icons/bs";
import moment from "moment";
import { categories } from "../utils/EmarketCategory";

const E_marketDashboard = () => {
  const [transactions, setTransactions] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [titleSearch, setTitleSearch] = useState<string>("");

  const navigate = useNavigate();
  const timestampDate = new TimestampDate();

  useEffect(() => {
    setTransactions([]); // Reset transactions when filters change
    fetchTransactions(1);
  }, [statusFilter, typeFilter, dateFilter, titleSearch]);

  const fetchTransactions = async (pageNum = 1) => {
    setLoading(true); 
    try {
      const params: any = { page: pageNum };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      if (dateFilter) params.date = dateFilter.toISOString().split("T")[0];
      if (titleSearch) params.title = titleSearch.toLowerCase();

      const response = await axios.get(`${baseURL}v1/emarket/admin/getAll`, {
        params,
        headers: { Authorization: `Bearer ${getCookies()}` },
      });

      const newTransactions: ServiceItem[] = timestampDate.parseTimestampToDate(
        response.data.contents
      );
      
      setTransactions((prev) => (pageNum === 1 ? newTransactions : [...prev, ...newTransactions]));
      setHasMore(response.data.hasMore);
      setPage(pageNum + 1);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions(1);
  };

  const loadMore = () => {
    if (!loading && hasMore) fetchTransactions(page);
  };

  return (
    <div className="p-4">
      <Navbar />
      <h1 className="text-2xl font-bold mb-4 text-primary">E-Market Dashboard</h1>
      <Button text="Back" onClick={() => navigate(-1)} />

      {/* Filters */}
      <div className="mb-4 flex gap-4 my-4 flex-wrap">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <input
            type="text"
            value={titleSearch}
            onChange={(e) => setTitleSearch(e.target.value)}
            placeholder="Search by Title"
            className="border rounded px-2 py-1"
          />
          <button type="submit" className="p-2 text-white bg-primary rounded">
            <BsSearch />
          </button>
        </form>


        <select
          value={typeFilter || ""}
          onChange={(e) => setTypeFilter(e.target.value || null)}
          className="border rounded px-2 py-1"
        >
          <option value="">Filter by Category</option>
          {categories.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
        </select>

        <DatePicker
          selected={dateFilter}
          onChange={setDateFilter}
          placeholderText="Filter by Date"
          className="border rounded px-2 py-1"
        />
      </div>

      {/* Transactions Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">Created</th>
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">Category</th>
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">title</th>
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">Country</th>
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">Email</th>
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">Phone</th>
              <th className="px-4 py-2 text-[0.7rem] md:text-sm">See More</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length > 0 &&
              transactions.map((item: ServiceItem) => (
                <tr key={item.id} className="border-b">
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm">{moment(item.created).format("YYYY-MM-DD")}</td>
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm">{item.category}</td>
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm">{item.title}</td>
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm">{item.selectedCountry}</td>
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm">{item.sellerEmail}</td>
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm">{item.sellerPhone}</td>
                  <td className="px-4 py-2 text-[0.7rem] md:text-sm cursor-pointer" onClick={() => navigate(`/dashboard/${item.id}/${item.user_id}/e_market`)}>
                    <BsViewList />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Infinite Scroll */}
      {loading && <p>Loading...</p>}
      {!loading && !hasMore && <p>No more transactions to load</p>}
      {hasMore && !loading && (
        <Button text="Load More" onClick={loadMore} />
      )}
    </div>
  );
};

export default E_marketDashboard;
