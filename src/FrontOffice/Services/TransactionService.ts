// src/Services/transactionService.ts
import axios from 'axios';
import { baseURL } from '../../firebase';
import { getCookies } from '../Services/getUser';
import { TimestampDate } from 'timestamp-date';
import { ServiceItem, Transaction } from '../../Types/userInterface';

const timestampDate = new TimestampDate();

export const fetchTransactions = async (
  userId: string, 
  pageNum = 1, 
  dateFilter: Date | null = null, 
  typeFilter: string = ''
) => {
  try {
    const params: { date?: string; type?: string; page: number, userId?: string } = { 
      page: pageNum, 
      userId 
    };

    if (dateFilter) {
      params.date = dateFilter.toISOString().split('T')[0]; // Send date in YYYY-MM-DD format
    }
    if (typeFilter) {
      params.type = typeFilter;
    }

    const response = await axios.get(baseURL + 'v1/transaction', {
      params,
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });

    const transactions: Transaction[] = timestampDate.parseTimestampToDate(response.data.contents);
    const hasMore = response.data.hasMore;
    
    return { transactions, hasMore }; // Return both transactions and hasMore flag
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error; // Throw the error so it can be handled elsewhere
  }
};


export const fetchServices = async (
  userId: string, 
  pageNum = 1, 
  dateFilter: Date | null = null, 
  typeFilter: string = ''
) => {
  try {
    const params: { date?: string; type?: string; page: number, userId?: string } = { 
      page: pageNum, 
      userId 
    };

    if (dateFilter) {
      params.date = dateFilter.toISOString().split('T')[0]; // Send date in YYYY-MM-DD format
    }
    if (typeFilter) { 
      params.type = typeFilter;
    }

    const response = await axios.get(baseURL + 'v1/emarket', {
      params,
      headers: {
        Authorization: `Bearer ${getCookies()}`, 
      },
    }); 

    const transactions: ServiceItem[] = timestampDate.parseTimestampToDate(response.data.contents);
    const hasMore = response.data.hasMore;
    
    return { transactions, hasMore }; // Return both transactions and hasMore flag
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error; // Throw the error so it can be handled elsewhere
  }
};