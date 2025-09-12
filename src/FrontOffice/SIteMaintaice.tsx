import React from 'react';

const UnderMaintenance: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-200 text-gray-700 font-sans">
      <div className="max-w-screen-lg w-full h-full text-center p-4">
        <div className="bg-white mt-12 mx-auto rounded-lg shadow-lg p-8">
          <div className="flex justify-center mt-8 mb-4">
            <div className="w-20 h-20 bg-center bg-cover mr-2" style={{ backgroundImage: 'url(data:image/svg+xml,%3Csvg%20version%3D%221.1%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20xmlns%3Axlink%3D%22http%3A%2F%2Fwww.w3.org%2F1999%2Fxlink%22%20xmlns%3Aa%3D%22http%3A%2F%2Fns.adobe.com%2FAdobeSVGViewerExtensions%2F3.0%2F%22%20x%3D%220px%22%20y%3D%220px%22%20width%3D%2281px%22%20height%3D%2280.5px%22%20viewBox%3D%220%200%2081%2080.5%22%20style%3D%22overflow%3Ascroll%3Benable-background%3Anew%200%200%2081%2080.5%3B%22%20xml%3Aspace%3D%22preserve%22%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E.st0%7Bfill%3A%23383838%3B%7D%3C%2Fstyle%3E%3Cdefs%3E%3C%2Fdefs%3E%3Cpath%20class%3D%22st0%22%20d%3D%22M30.3%2C68.2c1.2%2C0.2%2C2.3%2C0.9%2C3.8%2C1.2c1.6%2C0.3%2C2.7%2C0.6%2C4%2C0.4l4.9%2C9.6c0.6%2C0.9%2C1.4%2C1.1%2C2.3%2C0.9l15.3-4.9c0.5-0.3%2C1-1%2C0.9-2.3l-1.8-10.6c2-1.6%2C3.6-3.7%2C5.3-5.8l10.5%2C0.6c1.1%2C0.6%2C2.1-0.4%2C2.3-1.1L81%2C40.7c0.2-0.8-0.4-2.1-1.1-2.3l-10.2-3.8c-0.3-2.5-1.4-4.8-2.5-7.5l5.9-8.5c0.6-1.1%2C0.4-1.9-0.2-2.9l-12-10.7c-0.3-0.5-1.6-0.3-2.5%2C0.3l-8%2C6.9c-1.2-0.2-2.3-0.9-3.8-1.2c-1.6-0.3-2.7-0.6-4-0.4L37.7%2C1c-0.6-0.9-1.4-1.1-2.3-0.9L20.1%2C5c-0.5%2C0.3-1%2C1-0.9%2C2.3l1.8%2C10.6c-2%2C1.6-3.6%2C3.7-5.3%2C5.8L5.3%2C23c-0.8-0.2-1.7%2C0.4-2%2C1.6L0%2C40.2c-0.2%2C0.8%2C0.4%2C2.1%2C1.1%2C2.3l9.8%2C3.7c0.7%2C2.6%2C1.4%2C5.2%2C2.5%2C7.5l-6%2C8.9c-0.6%2C0.7-0.4%2C2%2C0.3%2C2.5l12%2C10.7c0.7%2C0.5%2C1.9%2C0.8%2C2.4%2C0.1L30.3%2C68.2z%20M26.7%2C37.3c1.6-7.4%2C9.1-12.3%2C16.5-10.8S55.6%2C35.7%2C54%2C43.1c-1.6%2C7.4-9.1%2C12.3-16.5%2C10.7C30.1%2C52.3%2C25.1%2C44.7%2C26.7%2C37.3L26.7%2C37.3z%22%2F%3E%3C%2Fsvg%3E)' }}></div>
            <div className="w-24 h-24 bg-center bg-cover mr-2" style={{ backgroundImage: 'url(data:image/svg+xml,%3Csvg%20version%3D%221.1%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20xmlns%3Axlink%3D%22http%3A%2F%2Fwww.w3.org%2F1999%2Fxlink%22%20xmlns%3Aa%3D%22http%3A%2F%2Fns.adobe.com%2FAdobeSVGViewerExtensions%2F3.0%2F%22%20x%3D%220px%22%20y%3D%220px%22%20width%3D%22103px%22%20height%3D%22103.7px%22%20viewBox%3D%220%200%20103%20103.7%22%20style%3D%22overflow%3Ascroll%3Benable-background%3Anew%200%200%20103%20103.7%3B%22%20xml%3Aspace%3D%22preserve%22%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E.st0%7Bfill%3A%23F6921E%3B%7D%3C%2Fstyle%3E%3Cdefs%3E%3C%2Fdefs%3E%3Cpath%20class%3D%22st0%22%20d%3D%22M87.3%2C64.8c0.3-1.5%2C1.1-2.9%2C1.6-4.9c0.4-2%2C0.7-3.5%2C0.5-5.1l12.3-6.3c1.2-0.8%2C1.4-1.8%2C1.1-2.9l-6.3-19.6c-0.4-0.6-1.3-1.3-2.9-1.1l-13.5%2C2.3c-2.1-2.5-4.7-4.5-7.5-6.2l-2.5-14.1c-0.4-1.4-1.3-1.8-2.6-1.8L61.2%2C0c-1.4%2C0-2.3%2C0.6-2.6%2C1.8L52.1%2C15c-2.9%2C1.2-5.4%2C2.8-7.9%2C4.7l-12.6-3.1c-1.2-0.6-2.5%2C0-2.9%2C1.1L23%2C37.4c-0.3%2C1.4%2C0%2C2.3%2C1.1%2C2.9l10.6%2C7.6c-0.2%2C1.8-0.2%2C3.4%2C0.2%2C5.1l-8.8%2C10.4c-0.6%2C1.1-0.4%2C2.1%2C0.5%2C2.9l19.6%2C6.3c1.2%2C0.3%2C2.1%2C0.2%2C2.9-0.5l8.5-11.8c1.7%2C0.8%2C3.2%2C1.5%2C4.9%2C1.9l3.6%2C13.5c0.4%2C1.2%2C1.5%2C1.9%2C2.9%2C1.1l18.4-9.6C87.3%2C66%2C87.3%2C65.4%2C87.3%2C64.8L87.3%2C64.8z%20M53.8%2C44.6c-6.5%2C4.9-15.7%2C3.4-20.6-3.1c-4.9-6.5-3.4-15.7%2C3.1-20.6c6.5-4.9%2C15.7-3.4%2C20.6%2C3.1C61.8%2C30.4%2C60.3%2C39.7%2C53.8%2C44.6L53.8%2C44.6z%22%2F%3E%3C%2Fsvg%3E)' }}></div>
          </div>
          <h2 className="text-3xl font-bold mb-4">Under Maintenance</h2>
          <p className="mb-8">Sorry for the inconvenience but we're performing some maintenance at the moment. We'll be back online shortly!</p>
        </div>
      </div>
    </div>
  );
};

export default UnderMaintenance;
