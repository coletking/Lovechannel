import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import moment from "moment";
import { TimestampDate } from "timestamp-date";
import { advert } from "../../Types/userInterface";
import AdvertCard from "./AdvertModal";

const AdvertHistrory: React.FC = () => {
  const [transactions, setTransactions] = useState<advert[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true); // Track if more data is available
  const timestampDate = new TimestampDate();

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter, typeFilter]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop !==
        document.documentElement.offsetHeight
      )
        return;
      if (hasMore && !loading) {
        fetchTransactions(page); // Fetch more data when scrolled to the bottom
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [page, hasMore, loading]);

  const fetchTransactions = async (pageNum = 1) => {
    setLoading(true);
    try {
      const params: { date?: string; type?: string; page: number } = {
        page: pageNum,
      };
      if (dateFilter) {
        params.date = dateFilter.toISOString().split("T")[0]; // Send date in YYYY-MM-DD format
      }
      if (typeFilter) {
        params.type = typeFilter;
      }

      const response = await axios.get(baseURL + "v1/transaction/advert", {
        params,
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      const newTransactions: advert[] = timestampDate.parseTimestampToDate(
        response.data.contents
      );
      setTransactions((prev) => [...prev, ...newTransactions]);
      setHasMore(response.data.hasMore); // Set whether more transactions are available
      setPage((prevPage) => prevPage + 1); // Increment the page
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
    setLoading(false);
  };
 
  const handleDateChange = (date: Date | null) => {
    setDateFilter(date);
    setTransactions([]); // Clear the transactions list when filters change
    setPage(1); // Reset to the first page
    setHasMore(true); // Allow fetching more data with the new filter
  };

  const handleTypeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setTypeFilter(event.target.value);
    setTransactions([]); // Clear the transactions list when filters change
    setPage(1); // Reset to the first page
    setHasMore(true); // Allow fetching more data with the new filter
  };

  return (
    <div className="p-1">
      <h1 className="text-[1.2rem] font-bold mb-4 text-primary">
        Transaction History
      </h1>

      <div className="mb-4 flex gap-4 flex-col md:flex-row md:space-x-4">
        <DatePicker
          selected={dateFilter}
          onChange={handleDateChange}
          placeholderText="Filter by date"
        />
        <select value={typeFilter} onChange={handleTypeChange}>
          <option value="">All types</option>
          <option value="wallet funding">Wallet Funding</option>
          <option value="withdrawal">Withdrawal</option>
          {/* Add more transaction types as needed */}
        </select>
      </div>

      <div className="overflow-x-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    {transactions.map((ad, key) => (
      <AdvertCard advert={ad} key={key} />
    ))}
  </div>
      </div>

      {loading && <p>Loading...</p>}
      {!hasMore && <p>No more transactions to load</p>}
    </div>
  );
};

export default AdvertHistrory;
