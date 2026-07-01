import BottomNav from "@/components/shared/BottomNav"
import AddTransactionSheet from "@/components/shared/AddTransactionSheet"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-[#F7F5EF]">
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>
      <BottomNav />
      <AddTransactionSheet />
    </div>
  )
}
