import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import { TimestampDate } from "timestamp-date";
import { baseURL } from "../firebase";
import { getCookies } from "../FrontOffice/Services/getUser";
import moment from "moment";
import { Transaction } from "../Types/userInterface";
import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import { useNavigate } from "react-router-dom";
import { CgMore } from "react-icons/cg";
import TransactionModal from "./Component/TransactionModal";
import { toast } from "react-toastify";
import { useAuth } from "../FrontOffice/Services/AuthContext";

const WalletHistory = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const { user } = useAuth();
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null); // State for modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false); // Modal visibility state

  const timestampDate = new TimestampDate();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter, typeFilter]);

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
      const response = await axios.get(baseURL + "v1/transaction", {
        params,
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      const newTransactions: Transaction[] = timestampDate.parseTimestampToDate(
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

  const handleMoreClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction); // Set the selected transaction for the modal
    setIsModalOpen(true); // Open the modal
  };

  const handleCloseModal = () => {
    setIsModalOpen(false); // Close the modal
  };

  const handleSuspendUser = async () => {

    if(!selectedTransaction){
      return toast.error("Please select a transaction")
    }
    setLoading(true);

    const token = getCookies();

    try {
      const response = await axios.post(
        baseURL + "v1/user/account-status",
        {
          actionType: "suspend",
          userid: selectedTransaction?.user_id,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        toast.success(response.data.message);
        fetchTransactions();
        setLoading(false);
        return;
      }
      fetchTransactions();
      toast.error(response.data.message);
      // Optionally handle response data here
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(false);
  };

  // const handleFlagTransaction = (transactionId: string) => {
  //   // Implement flagging transaction logic here
  //   console.log(`Flag transaction: ${transactionId}`);
  //   handleCloseModal();
  // };

  const handleAcceptWithdrawal = async (transactionId: string) => {
    if(!selectedTransaction){
      return toast.error("Please select a transaction")
    }
    setLoading(true);

    const token = getCookies();

    try {
      const response = await axios.post(
        baseURL + "v1/transaction/account-status",
        {
          actionType: "active",
          userid: selectedTransaction?.user_id,
          token: selectedTransaction.id,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        toast.success(response.data.message);
        fetchTransactions();
        setLoading(false);
        handleCloseModal();
        return;
      }
      toast.error(response.data.message);
      // Optionally handle response data here
    } catch (error: any) {
      toast.error(error.message);
      handleCloseModal();
    }
    setLoading(false);
  
  };

  const handleRejectWithdrawal = async (transactionId: string) => {
    if(!selectedTransaction){
      return toast.error("Please select a transaction")
    }
    setLoading(true);

    const token = getCookies();

    try {
      const response = await axios.post(
        baseURL + "v1/transaction/account-status",
        {
          actionType: "suspend",
          userid: selectedTransaction.user_id,
          token: selectedTransaction.id,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        toast.success(response.data.message);
        fetchTransactions();
        setLoading(false);
        handleCloseModal();
        return;
      }
      toast.error(response.data.message);
    } catch (error: any) {
      toast.error(error.message);
      handleCloseModal();
    }
    setLoading(false);
  
  };

  return (
    <div className="p-1">
      <Navbar />
      <h1 className="text-[1.2rem] font-bold mb-4 text-primary">
        Transaction History
      </h1>

      <div>
        <Button text="Back" onClick={() => navigate(-1)} />
      </div>

      <div className="mb-4">
        <p>
          This section provides a comprehensive set of controls where you can
          approve withdrawals, block users for suspicious activities, and credit
          users as necessary. Simply apply the relevant filters to perform the
          desired actions.
        </p>
      </div>

      <div className="mb-4 flex gap-4 flex-col md:flex-row md:space-x-4">
        <DatePicker
          selected={dateFilter}
          onChange={setDateFilter}
          placeholderText="Filter by date"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All types</option>
          <option value="funding">Wallet Funding</option>
          <option value="credited">Credited</option>
          <option value="In-review">In-review</option>
          <option value="withdrawal">Withdrawal</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200">
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Created
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Closed
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Customer
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                USD
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Coin
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Naira
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Status
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Type
              </th>
              <th className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                Action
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
                  {moment(transaction.closeDate).format("YYYY-MM-DD HH:mm")}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.customer}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  ${transaction.usd_amount.toFixed(2)}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.loveCoin.toFixed(2)}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  ₦{transaction.nairaAmount.toFixed(2)}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.transaction_status}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {transaction.type}
                </td>
                <td className="px-2 text-[0.7rem] xl:text-[1rem] py-1 text-start">
                  {" "}
                  <button onClick={() => handleMoreClick(transaction)}>
                    <CgMore />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isModalOpen && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={handleCloseModal}
          onSuspend={handleSuspendUser}
          isloading={loading}
          // onFlag={handleFlagTransaction}
          onAccept={handleAcceptWithdrawal}
          onReject={handleRejectWithdrawal}
        />
      )}

      {loading && <p>Loading...</p>}
      {!loading && !hasMore && <p>No more transactions to load</p>}
    </div>
  );
};

export default WalletHistory;
