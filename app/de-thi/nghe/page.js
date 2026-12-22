import ExamList from "@/components/exam/ExamList";

export const metadata = {
  title: "Đề thi chuyên môn: chăm sóc, an toàn, IT",
  description: "Đề tình huống theo cấu trúc 特定技能: dịch, phiên âm Latinh, tách từ, ngữ pháp, vì sao đáp án đúng và vì sao các đáp án khác sai. Kèm chỉ dẫn phần cần học trong Thư viện.",
};

export default function Page() {
  return <ExamList kind="nghe" />;
}
