import React, { useState, useEffect, useRef } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { ServiceItem, Transaction, userModel } from '../../Types/userInterface';
import { fetchServices, fetchTransactions } from '../Services/TransactionService';
import JobList from './ServiceCard';

interface User {
  user_id: userModel;
}
const categories = [
    "Car, motor and car parts",
    "Accommodation and Housing",
    "Lands and Properties",
    "Electronics and house appliances",
    "Beauty & Fashion & Health",
    "Mother and Child",
    "Groceries",
    "Self development",
    "House and garden",
    "Agricultural industry",
    "Sports, arts, free time, camp, tourism",
    "Equipments",
    "Hire and rentals",
    "Employee Services",
    "Employer",
    "Recycle",
    "Transport",
    "Our in House delivery",
  ];
const ServiceHistory = ({ user_id }: User) => {
  const [transactions, setTransactions] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null); // Ref for the scrollable container

  useEffect(() => {
    handleFetchTransactions();
  }, [dateFilter, typeFilter]);

  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (container) {
        const { scrollTop, scrollHeight, clientHeight } = container;
        if (scrollTop + clientHeight >= scrollHeight - 10 && hasMore && !loading) {
          handleFetchTransactions(page); // Fetch more data when scrolled to the bottom of the table
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [page, hasMore, loading]);

  const handleFetchTransactions = async (pageNum = 1) => {
    setLoading(true);
    try {
      const { transactions: newTransactions, hasMore } = await fetchServices(
        user_id.id,
        pageNum,
        dateFilter,
        typeFilter
      );
      setTransactions((prev) => [...prev, ...newTransactions]);
      setHasMore(hasMore);
      setPage((prevPage) => prevPage + 1);
    } catch (error) {
      console.error('Error fetching transactions:', error);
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
      <h1 className="text-[1.2rem] font-bold mb-4 text-primary"> Services List</h1>
      <div className="mb-4 flex gap-4 flex-col md:flex-row md:space-x-4">
        <DatePicker selected={dateFilter} onChange={handleDateChange} placeholderText="Filter by date" />
        <select value={typeFilter} onChange={handleTypeChange}>
          <option value="">All types</option>credited
          {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          {/* Add more transaction types as needed */}
        </select>
      </div>
  
      <div ref={containerRef} className="overflow-x-auto h-[40vh] overflow-hidden overflow-y-auto scrollbar-hide">
      <JobList jobs={transactions as ServiceItem[]}  user={user_id}/>
        {loading && <p>Loading...</p>}
        {!hasMore && <p>No more data to load</p>}
      </div>
    </div>
  ); 
};

export default ServiceHistory;
