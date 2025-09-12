import React, { useState, useEffect, useRef } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { Transaction } from '../../Types/userInterface';
import { fetchTransactions } from '../Services/TransactionService';

interface User {
  user_id: string;
}

const WalletHistory = ({ user_id }: User) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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
      const { transactions: newTransactions, hasMore } = await fetchTransactions(
        user_id,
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
      <h1 className="text-[1.2rem] font-bold mb-4 text-primary">Transaction History</h1>
      <div className="mb-4 flex gap-4 flex-col md:flex-row md:space-x-4">
        <DatePicker selected={dateFilter} onChange={handleDateChange} placeholderText="Filter by date" />
        <select value={typeFilter} onChange={handleTypeChange}>In-review
          <option value="">All types</option>credited
          <option value="funding">Wallet Funding</option>
          <option value="credited">Credited</option>
          <option value="In-review">In-review</option>
          <option value="withdrawal">Withdrawal</option>
          <option value="Coin debit">Coin debit</option>
          <option value="Coin credit">Coin credit</option>
          <option value="Advert Payment">Advert Payment</option>
          {/* Add more transaction types as needed */}
        </select>
      </div>
  
      <div ref={containerRef} className="overflow-x-auto h-[40vh] overflow-hidden overflow-y-auto scrollbar-hide">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200">
              <th className="px-2 text-[0.7rem] py-1 text-start">Created</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">Closed</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">USD</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">Coin</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">Naira</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">Status</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">Type</th>
              <th className="px-2 text-[0.7rem] py-1 text-start">Customer</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="border-b">
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  {moment(transaction.created).format("YYYY-MM-DD HH:mm")}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  {moment(transaction.closeDate).format("YYYY-MM-DD HH:mm")}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  ${transaction.usd_amount.toFixed(2)}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  {transaction.loveCoin.toFixed(2)}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  ₦{transaction.nairaAmount.toFixed(2)}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  {transaction.transaction_status}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  {transaction.type}
                </td>
                <td className="px-2 text-[0.7rem] py-1 text-start">
                  {transaction.customer}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p>Loading...</p>}
        {!hasMore && <p>No more transactions to load</p>}
      </div>
    </div>
  );
};

export default WalletHistory;
