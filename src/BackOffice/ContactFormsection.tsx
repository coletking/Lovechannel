import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import { TimestampDate } from "timestamp-date";
import { baseURL } from "../firebase";
import { getCookies } from "../FrontOffice/Services/getUser";
import moment from "moment";
import { ContactForm } from "../Types/userInterface";
import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import { useNavigate } from "react-router-dom";
import { CgMore } from "react-icons/cg";
import TransactionModal from "./Component/TransactionModal";
import { useAuth } from "../FrontOffice/Services/AuthContext";

const ContactFormsection = () => {
  const [transactions, setTransactions] = useState<ContactForm[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const timestampDate = new TimestampDate();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter]);

  const fetchTransactions = async (pageNum = 1) => {
    setLoading(true);
    try {
      const params: { date?: string; page: number } = {
        page: pageNum,
      };
      if (dateFilter) {
        params.date = dateFilter.toISOString().split("T")[0]; // Send date in YYYY-MM-DD format
      }
 
      const response = await axios.get(baseURL+"v1/transaction/send/message", {
        params,
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      })
      const newTransactions: ContactForm[] = timestampDate.parseTimestampToDate(
        response.data.contents
      );
      setTransactions((prev) => [...prev, ...newTransactions]);
      setHasMore(response.data.hasMore);
      setPage((prevPage) => prevPage + 1);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
    setLoading(false);
  };



  return (
    <div className="p-1">
      <Navbar />
      <h1 className="text-[1.2rem] font-bold mb-4 text-primary">
       Contact Center
      </h1>

      <div>
        <Button text="Back" onClick={() => navigate(-1)} />
      </div>

  

      <div className="mb-4 flex gap-4 flex-col justify-end md:flex-row md:space-x-4">
        <DatePicker
          selected={dateFilter}
          onChange={setDateFilter}
          placeholderText="Filter by date"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200">
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Created
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Email
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Customer
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Number
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Message
              </th> 
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="border-b">
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {moment(transaction.created).format("YYYY-MM-DD HH:mm")}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.email}
                </td>

                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.fullName}
                </td>
             

                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.phoneNumber}
                </td>
             

                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.message}
                </td>
             
             
            
              </tr>
            ))}
          </tbody>
        </table>
      </div>
  


      {loading && <p>Loading...</p>}
      {!loading && !hasMore && <p>No more transactions to load</p>}
    </div>
  );
};

export default ContactFormsection;
