import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import SIteMaintaice from "./FrontOffice/SIteMaintaice";
import HomePage from "./FrontOffice/HomePage";
import SignIn from "./FrontOffice/Login";
import ForgetPassword from "./FrontOffice/ForgetPassword";
import Register from "./FrontOffice/Register";
import Validator from "./FrontOffice/Validator";
import Forbidden from "./FrontOffice/Forbidden";
import ResetPassword from "./FrontOffice/Services/ResetPassword";
import AboutUs from "./FrontOffice/AmoutUs";
import FourZeroThree from "./FrontOffice/UnauthorizePage";
import { AuthProvider } from "./FrontOffice/Services/AuthContext";
import ProtectedRoute from "./FrontOffice/Services/ProtectedRoute";
import UploadVideo from "./FrontOffice/AuthUser.ts/UploadVideo";
import UserDataSection from "./BackOffice/UserDataSection";
import CreateStaff from "./BackOffice/CreateStaff";
import CategioryMain from "./BackOffice/CategoryMain";
import SubCateory from "./BackOffice/SubcategoryList";
import TagsMain from "./BackOffice/TagsMain";
import SelectUploadType from "./FrontOffice/AuthUser.ts/SelectUploadType";
import ChannelHome from "./FrontOffice/AuthUser.ts/ChannelHome";
import ViewContentByTags from "./FrontOffice/ViewContentByTags";
import ContentTypeView from "./FrontOffice/ContentTypeView";
import SubHome from "./FrontOffice/SubHome";
import MainHome from "./FrontOffice/MainHome";
import UploadActivitis from "./FrontOffice/AuthUser.ts/UploadActivities";
import ShowContent from "./FrontOffice/AuthUser.ts/ShowContent";
import GiftManagementmAIN from "./BackOffice/GiftManagementmAIN";
import UploadBlog from "./FrontOffice/AuthUser.ts/UploadBlog";
import AdminDashboard from "./BackOffice/AdminDashboard";
import UserLogPage from "./BackOffice/UserLogPage";
import Blogcenter from "./BackOffice/Blogcenter";
import ShowBlog from "./FrontOffice/AuthUser.ts/ShowBlog";
import Followers from "./FrontOffice/AuthUser.ts/Followers";
import SavedContent from "./FrontOffice/AuthUser.ts/SavedContent";
import HistoryContent from "./FrontOffice/AuthUser.ts/History-content";
import Contentlog from "./BackOffice/ContentLog";
import ShowAdminContent from "./BackOffice/Component/ShowAdminContent";
import ShowAdminBlog from "./BackOffice/Component/ShowAdminBlog";
import ShowAdminAppeal from "./BackOffice/Component/ShowAdminAppeal";
import ShowAdminApprealcontent from "./BackOffice/Component/ShowAdmiAppeal";
import DashboardAdvert from "./FrontOffice/AuthUser.ts/AdvertDashboad";
import PaymentLogPage from "./BackOffice/PaymentLogPage";
import ContactUs from "./FrontOffice/ContactUs";
import ContactFormsection from "./BackOffice/ContactFormsection";
import MarketPlace from "./FrontOffice/MarketPlace";
import MainMarketPlace from "./FrontOffice/AuthUser.ts/MainMarketPlace";
import CreateNewEmarket from "./FrontOffice/AuthUser.ts/CreateNewEmarket";
import AccountCreattion from "./FrontOffice/AuthUser.ts/AccountSuspended";
import MarketPlaceDetails from "./FrontOffice/MarketPlaceDetails";
import MarketPlaceCategory from "./FrontOffice/MarketPlaceCategory";
import AdminSettings from "./BackOffice/AdminSection";
import E_marketDashboard from "./BackOffice/E_marketDashboard";
import ShowReportAdmin from "./BackOffice/ShowReportAdmin";
import ReportDecision from "./BackOffice/ReportDecision";
import E_marketAdmindetailsPage from "./BackOffice/E_marketAdmindetailsPage";
import AdvertHomePage from "./BackOffice/AdvertHomePage";
import AdvertManagementPage from "./BackOffice/Component/AdvertComponent";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* <Route path="/" element={<SIteMaintaice />} /> */}
          <Route path="/" element={<HomePage />} />
          {/* <Route path="/channel/:tag" element={<ViewContentByTags />} /> */}
          <Route path="/trending/content" element={<ViewContentByTags />} />
          <Route path="/content/:type" element={<ContentTypeView />} />
          <Route path="/login" element={<SignIn />} />
          <Route path="/reset-password" element={<ForgetPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/checker/:token" element={<Validator />} />
          <Route path="/inactive" element={<Forbidden />} />
          <Route path="/auth/reset/:token" element={<ResetPassword />} />
          <Route path="/aboutUs" element={<AboutUs />} />
          <Route path="/Contact-us" element={<ContactUs />} />
          <Route path="/unauthorize" element={<FourZeroThree />} />
          <Route path="/market-place" element={<MarketPlace />} />
          {/* users protected Rote */}
          <Route
            path="/:user_id/:category"
            element={
              <ProtectedRoute role="user">
                <SubHome />
              </ProtectedRoute>
            }
          />

          <Route
            path="/:user_id/:category/:subCategory"
            element={
              <ProtectedRoute role="user">
                <MainHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/upload-video/:id/:type"
            element={
              <ProtectedRoute role="user">
                <UploadVideo />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/upload-activities/:id/:type"
            element={
              <ProtectedRoute role="user">
                <UploadActivitis />
              </ProtectedRoute>
            }
          />

          <Route
            path="/create/new/channels"
            element={
              <ProtectedRoute role="user">
                <AccountCreattion />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/upload-post/:id/:type"
            element={
              <ProtectedRoute role="user">
                <UploadBlog />
              </ProtectedRoute>
            }
          />

          <Route
            path="/main/channel/:id/:type"
            element={
              <ProtectedRoute role="user">
                <ChannelHome />
              </ProtectedRoute>
            }
          />

          <Route
            path="/channel/:user_id/:id/:category/:subcat"
            element={
              <ProtectedRoute role="user">
                <ShowContent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/:user_id/following/channel"
            element={
              <ProtectedRoute role="user">
                <Followers />
              </ProtectedRoute>
            }
          />

          {/* <Route
            path="/:user_id/advert/center"
            element={
              <ProtectedRoute role="user">
                <DashboardAdvert />
              </ProtectedRoute>
            }
          /> */}

          <Route
            path="/:user_id/saved-content/love-channel"
            element={
              <ProtectedRoute role="user">
                <SavedContent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/:user_id/play-list/history/love-channel"
            element={
              <ProtectedRoute role="user">
                <HistoryContent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/post/content/:user_id/:id"
            element={
              <ProtectedRoute role="user">
                <ShowBlog />
              </ProtectedRoute>
            }
          />

          {/* users protected Rote */}
          <Route
            path="/dashboard/select-upload-type/:id/"
            element={
              <ProtectedRoute role="user">
                <SelectUploadType />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/e-market/new_item/:id"
            element={
              <ProtectedRoute role="user">
                <CreateNewEmarket />
              </ProtectedRoute>
            }
          />

          <Route
            path="/market-place"
            element={
              <ProtectedRoute role="user">
                <MarketPlace />
              </ProtectedRoute>
            }
          />

          <Route
            path="/details/market-place/:user_id/:service_id"
            element={
              <ProtectedRoute role="user">
                <MarketPlaceDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/category/market-place/:cat"
            element={
              <ProtectedRoute role="user">
                <MarketPlaceCategory />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="/market-place"
            element={
              <ProtectedRoute role="user">
                <MarketPlace />
              </ProtectedRoute>
            }
          /> */}

          {/* other routes */}
          {/* admin protected Rote */}

          <Route
            path="/dashboard/users/main"
            element={
              <ProtectedRoute role="admin">
                <UserLogPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/content/main"
            element={
              <ProtectedRoute role="admin">
                <Contentlog />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/users/:id/:info"
            element={
              <ProtectedRoute role="admin">
                <UserDataSection />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard/:id/"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/users/:id/:info"
            element={
              <ProtectedRoute role="admin">
                <UserDataSection />
              </ProtectedRoute>
            }
          />

          <Route
            path="/category/home"
            element={
              <ProtectedRoute role="admin">
                <CategioryMain />
              </ProtectedRoute>
            }
          />

          <Route
            path="/Tags/home"
            element={
              <ProtectedRoute role="admin">
                <TagsMain />
              </ProtectedRoute>
            }
          />

          <Route
            path="/gift/home"
            element={
              <ProtectedRoute role="admin">
                <GiftManagementmAIN />
              </ProtectedRoute>
            }
          />

          <Route
            path="/blog/home"
            element={
              <ProtectedRoute role="admin">
                <Blogcenter />
              </ProtectedRoute>
            }
          />

          <Route
            path="/category/home/subcategory/:id"
            element={
              <ProtectedRoute role="admin">
                <SubCateory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/:id/:user_id/content/:type"
            element={
              <ProtectedRoute role="admin">
                <ShowAdminContent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/:id/:user_id/:type"
            element={
              <ProtectedRoute role="admin">
                <ShowAdminBlog />
              </ProtectedRoute>
            }
          />

          {/* admin protected Rote */}
          <Route
            path="/auth/create-new-staff"
            element={
              <ProtectedRoute role="super_admin">
                <CreateStaff />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/appeal"
            element={
              <ProtectedRoute role="admin">
                <ShowAdminAppeal />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/:id/:user_id/appeals"
            element={
              <ProtectedRoute role="admin">
                <ShowAdminApprealcontent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/payment"
            element={
              <ProtectedRoute role="admin">
                <PaymentLogPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/contact"
            element={
              <ProtectedRoute role="admin">
                <ContactFormsection />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/setting"
            element={
              <ProtectedRoute role="admin">
                <AdminSettings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/e-market/center"
            element={
              <ProtectedRoute role="admin">
                <E_marketDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/report/center"
            element={
              <ProtectedRoute role="admin">
                <ShowReportAdmin />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/:id/:user_id/report"
            element={
              <ProtectedRoute role="admin">
                <ReportDecision />
              </ProtectedRoute>
            }
          />

          
<Route
            path="/dashboard/:id/:user_id/e_market"
            element={
              <ProtectedRoute role="admin">
                <E_marketAdmindetailsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/advert"
            element={
              <ProtectedRoute role="admin">
                <AdvertHomePage />
              </ProtectedRoute>
            }
            />

                <Route
            path="/admin/advert/:id"
            element={
              <ProtectedRoute role="admin">
                <AdvertManagementPage />
              </ProtectedRoute>
            }
            />

            
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
