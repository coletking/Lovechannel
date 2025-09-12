import React from "react";
import Navbar from "./Component/AdminNavbar";
import { Link } from "react-router-dom";

function AdminDashboard() {
  return (
    <div>
      <Navbar />
      <div>
        <div className="bg-[#232D3F] mb-3 min-h-screen">
          <div className="text-center text-[2rem] p-5 font-extrabold text-white border-b-2  mb-10">
            Control Panel
          </div>
          <div className="">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 p-2 gap-7">
              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Users
                </h1>
                <p className="text-sm text-center">
                  The user section in the control panel enables administrators
                  to efficiently manage user accounts, define access permissions
                  through role-based controls, and implement security features
                  such as password management and activity logs.
                </p>
                <Link
                  to="/dashboard/users/main"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Content
                </h1>
                <p className="text-sm text-center">
                  The content section facilitates the recording, monitoring, and
                  analysis of content records, providing a transparent and
                  organized view of activities such as new content, or other
                  relevant interactions within the system.
                </p>
                <Link
                  to="/dashboard/content/main"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  E-market
                </h1>
                <p className="text-sm text-center">
                  The e-market section facilitates the recording, monitoring,
                  and analysis of e-market records, providing a transparent and
                  organized view of activities such as new e-market, or other
                  relevant interactions within the system.
                </p>
                <Link
                  to="/dashboard/e-market/center"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Report
                </h1>
                <p className="text-sm text-center">
                  The Reports section handles all user-reported content,
                  This section allows administrators to view,
                  assess, and take appropriate action on reported content,
                  ensuring the platform maintains a safe and compliant
                  environment. 
                </p>
                <Link
                  to="/dashboard/report/center"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Category
                </h1>
                <p className="text-sm text-center">
                  The "Category" section allows administrators to efficiently
                  manage product categories within the system. It offers
                  functionality to create, edit, and delete categories, ensuring
                  that product listings stay organized and up-to-date.
                </p>
                <Link
                  to="/category/home"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Tags
                </h1>
                <p className="text-sm text-center">
                  The "Tags" section allows users to create, manage, and
                  categorize keywords or labels that can be applied across
                  various products or content. Administrators can add, edit, and
                  delete tags to maintain a structured tagging system, improving
                  the user experience by enabling faster and more accurate
                  content discovery.
                </p>
                <Link
                  to="/Tags/home"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Gift
                </h1>
                <p className="text-sm text-center">
                  The "Gift" section allows users to send virtual gifts to
                  content creators or other users within the platform. Users can
                  browse a selection of available gifts and choose the one they
                  want to send.
                </p>
                <Link
                  to="/gift/home"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>
              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Blog
                </h1>
                <p className="text-sm text-center">
                  The "Blog" section provides a platform for creating and
                  sharing articles, updates, and insights. It enables thenp
                  creation, editing, and deletion of blog posts, giving
                  administrators control over the content that is published.
                </p>
                <Link
                  to="/blog/home"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Transaction
                </h1>
                <p className="text-sm text-center">
                  The "Payment" section handles all financial transactions
                  within the platform. It provides a secure and seamless way to
                  process payments, whether for product purchases,
                  subscriptions, or other services. Administrators can monitor
                  and manage payment records, ensuring accurate and timely
                  transactions.
                </p>
                <Link
                  to="/dashboard/payment"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Appeal
                </h1>
                <p className="text-sm text-center">
                  The "Appeal" section allows users to submit formal requests to
                  review decisions made on the platform. It provides a
                  transparent process for addressing disputes, ensuring fairness
                  and clarity. Administrators can review, manage, and resolve
                  appeals, ensuring that every user has the opportunity to be
                  heard.
                </p>
                <Link
                  to="/dashboard/appeal"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Support
                </h1>
                <p className="text-sm text-center">
                  The Support section hanle all record of contact sent from the
                  user. providing a transparent and organized view of activities
                  such as new message, or other relevant interactions within the
                  system.
                </p>
                <Link
                  to="/dashboard/contact"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

                <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Advert
                </h1>
                <p className="text-sm text-center">
                  The advert section handle all record of advert sent from the
                  user and other relevant interactions within the
                  system.
                </p>
                <Link
                  to="/dashboard/advert"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>

              <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex justify-center items-center  flex-col bg-white rounded-lg">
                <h1 className="text-center font-extrabold text-[1.4rem]  p-2 text-[#58401d] ">
                  Settings
                </h1>
                <p className="text-sm text-center">
                  The Settings section handles all configurations of the system,
                  providing a clear and organized view of activities such as
                  managing new messages and other relevant interactions. In this
                  section, administrators can edit and update rates, as well as
                  make other necessary adjustments to ensure smooth system
                  functionality.
                </p>
                <Link
                  to="/dashboard/setting"
                  className="bg-[#febc5a] hover:bg-[#58401d] text-white font-bold py-2 px-4 rounded m-3 w-full text-center"
                >
                  Open
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
