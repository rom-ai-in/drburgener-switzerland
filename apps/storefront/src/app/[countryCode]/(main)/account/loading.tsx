import Spinner from "@modules/common/icons/spinner"

export default function Loading() {
  return (
    <div className="flex min-h-[40vh] w-full items-center justify-center text-gold-deep">
      <Spinner size={28} />
    </div>
  )
}
