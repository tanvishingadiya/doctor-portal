import doctorIcon from '../../../assets/icons/auth/doctor_white.svg'

export default function DoctorLogoBox({
  icon = doctorIcon,
  alt = "Doctor",
  bg = "bg-island-green",
}) {
  return (
    <div className={`flex h-[100px] w-[100px] items-center justify-center rounded-[8px] ${bg}`}>
      <img
        src={icon}
        alt={alt}
        className="h-[60px] w-[60px] object-contain "
      />
    </div>
  )
}
