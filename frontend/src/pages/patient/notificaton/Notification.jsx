import NotificationTabs from "../../../components/patient/notification/NotificationTabs";
import NotificationCard from "../../../components/patient/notification/NotificationCard";
import EmptyNotification from "../../../components/patient/notification/EmptyNotification";
import notificationData from "../../../data/patient/notification";
import SearchIcon from "../../../assets/icons/general/search.svg";

const Notification = () => {
  return (
    <main className="flex min-h-full w-full min-w-0 flex-col gap-[20px] bg-white px-[12px] py-[20px] sm:px-[20px] lg:gap-[30px] lg:py-[30px]">
      {/* Tabs (left) and search box (right) */}
      <div className="flex w-full min-w-0 flex-col gap-[16px] lg:flex-row lg:items-center lg:justify-between lg:gap-[29px]">
        <NotificationTabs />

        <div className="flex h-[52px] w-full min-w-0 cursor-default items-center gap-[12px] rounded-[14px] border border-bellflower-blue bg-white px-[14px] text-dim-grey lg:h-[64px] lg:w-[530px] lg:shrink-0">
          <img
            src={SearchIcon}
            alt=""
            className="h-[22px] w-[22px] shrink-0 lg:h-[28px] lg:w-[28px]"
          />
          <span className="font-Lato text-[14px] font-normal text-dim-grey lg:text-[16px]">
            Search Notifications
          </span>
        </div>
      </div>

      {/* Cards, or the empty state when the data list is empty */}
      {notificationData.length > 0 ? (
        <section className="flex w-full flex-col gap-[16px] lg:gap-[32px]">
          {notificationData.map((item) => (
            <NotificationCard key={item.id} notification={item} />
          ))}
        </section>
      ) : (
        <EmptyNotification />
      )}
    </main>
  );
};

export default Notification;