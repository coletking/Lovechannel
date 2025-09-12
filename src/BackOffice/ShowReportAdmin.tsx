import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import { baseURL } from "../firebase";
import { getCookies } from "../FrontOffice/Services/getUser";
import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import { useNavigate } from "react-router-dom";
import { TimestampDate } from "timestamp-date";
import { reportData } from "../Types/userInterface";
import { BsViewList } from "react-icons/bs";
import moment from "moment";

const ShowReportAdmin = () => {
  const [transactions, setTransactions] = useState<reportData[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<Date | null>(null);

  const navigate = useNavigate();
  const timestampDate = new TimestampDate();
  useEffect(() => {
    setTransactions([]); // Reset transactions when filters change
    fetchTransactions(1);
  }, [statusFilter, typeFilter, dateFilter]);

  const fetchTransactions = async (pageNum = 1) => {
    setLoading(true);
    try {
      const params: any = { page: pageNum };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      if (dateFilter) params.date = dateFilter.toISOString().split("T")[0];

      const response = await axios.get(`${baseURL}v1/channel/report`, {
        params,
        headers: { Authorization: `Bearer ${getCookies()}` },
      });

      const newTransactions:reportData[] = timestampDate.parseTimestampToDate(
        response.data.contents
      );;
      setTransactions((prev) => (pageNum === 1 ? newTransactions : [...prev, ...newTransactions]));
      setHasMore(response.data.hasMore);
      setPage(pageNum + 1);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
    setLoading(false);
  };

  const loadMore = () => {
    if (!loading && hasMore) fetchTransactions(page); 
  };

const handleRouyte = (item:reportData) => {
  
  navigate(`/dashboard/${item.id}/${item.userId}/report`)
}

  return (
    <div className="p-4">
      <Navbar />
      <h1 className="text-2xl font-bold mb-4 text-primary">Report  Dashboard</h1>
      <Button text="Back" onClick={() => navigate(-1)} />

      {/* Filters */}
      <div className="mb-4 flex gap-4 my-4 flex-wrap">
        <select
          value={statusFilter || ""}
          onChange={(e) => setStatusFilter(e.target.value || null)}
          className="border rounded px-2 py-1"
        >
          <option value="">Filter by Status</option>
          <option value="Under Review">Under Review</option>
          <option value="Closed">Closed</option>
          <option value="Rejected">Rejected</option>
          <option value="Accepted">Accepted</option>
        </select>

        <select
          value={typeFilter || ""}
          onChange={(e) => setTypeFilter(e.target.value || null)}
          className="border rounded px-2 py-1"
        >
          <option value="">Filter by Type</option>
          <option value="e-market">E-market</option>
          <option value="content">Content</option>
          <option value="channel">Channel</option>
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
      <th className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">Created</th>
      <th className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">Status</th>
      <th className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">Type</th>
      <th className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">Message</th>
      <th className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">See More</th>
    </tr>
  </thead>
  <tbody>
    {transactions.length > 0 &&
      transactions.map((item: reportData) => (
        <tr key={item.id} className="border-b text-left">
          <td className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">{moment(item.createdAt).format("YYYY-MM-DD")}</td>
          <td className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">{item.status}</td>
          <td className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">{item.type}</td> 
          <td className="px-4 py-2 text-start text-[0.7rem] md:text-sm ">{item.newMessage}</td>
          <td className="px-4 py-2 text-start text-[0.7rem] md:text-sm cursor-pointer" onClick={()=>handleRouyte(item)}>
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

export default ShowReportAdmin;
