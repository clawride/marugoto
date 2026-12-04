// Each interpretation has a Japanese reading and a matching romanization.
export const verdicts = {
  cat:["Cát","Có thế thuận. Hãy thử một bước nhỏ ở việc bạn đã chuẩn bị.","準備してきたことを、少し進めてみましょう。","Junbi shite kita koto o, sukoshi susumete mimashō."],
  binh:["Bình","Thế cân bằng. Hoàn thành một việc quen thuộc trước khi nhận thêm việc.","新しいことを始める前に、今の仕事を一つ終えましょう。","Atarashii koto o hajimeru mae ni, ima no shigoto o hitotsu oemashō."],
  hung:["Hung","Có thế nghịch. Hôm nay nên kiểm tra lại điều còn mơ hồ trước khi quyết định.","決める前に、まだ曖昧な点を確かめましょう。","Kimeru mae ni, mada aimai na ten o tashikamemashō."],
};
export const topics = [
  {title:"Tình duyên",jp:"恋愛",rom:"ren’ai",palace:"Phu Thê",lines:{
    cat:["Một lời hỏi thăm cụ thể dễ mở đầu cuộc trò chuyện. Hãy hỏi về điều người kia đang mong đợi.","相手が楽しみにしていることを聞いてみましょう。","Aite ga tanoshimi ni shite iru koto o kiite mimashō."],
    binh:["Hãy để người kia kể hết câu chuyện trước khi chia sẻ ý mình.","自分の考えを話す前に、相手の話を最後まで聞きましょう。","Jibun no kangae o hanasu mae ni, aite no hanashi o saigo made kikimashō."],
    hung:["Nếu một tin nhắn có nhiều cách hiểu, hãy hỏi lại nhẹ nhàng trước khi kết luận.","メッセージの意味が曖昧なら、やさしく聞き返しましょう。","Messēji no imi ga aimai nara, yasashiku kikikaeshimashō."]}},
  {title:"Công danh và sự nghiệp",jp:"仕事",rom:"shigoto",palace:"Quan Lộc",lines:{
    cat:["Chọn một ý tưởng đã chuẩn bị kỹ và trình bày bằng một ví dụ ngắn.","準備した案を、短い例とともに伝えてみましょう。","Junbi shita an o, mijikai rei to tomo ni tsutaete mimashō."],
    binh:["Ghi ra việc quan trọng nhất và dành cho nó một khoảng thời gian riêng.","一番大切な仕事を書き出し、そのための時間を取りましょう。","Ichiban taisetsu na shigoto o kakidashi, sono tame no jikan o torimashō."],
    hung:["Đọc lại thời hạn và điều kiện của công việc trước khi nhận lời.","仕事を引き受ける前に、期限と条件を確かめましょう。","Shigoto o hikiukeru mae ni, kigen to jōken o tashikamemashō."]}},
  {title:"Tử tức và gia đình",jp:"子どもと家族",rom:"kodomo to kazoku",palace:"Tử Tức",lines:{
    cat:["Một việc cùng học hoặc cùng làm là dịp để gắn kết với con cháu hay người nhỏ tuổi.","一緒に何かを学ぶと、年下の人との絆が深まります。","Issho ni nanika o manabu to, toshishita no hito to no kizuna ga fukamarimasu."],
    binh:["Hãy hỏi người nhỏ tuổi muốn được giúp điều gì và dành thời gian nghe câu trả lời.","年下の人にどんな助けが必要か聞き、答えに耳を傾けましょう。","Toshishita no hito ni donna tasuke ga hitsuyō ka kiki, kotae ni mimi o katamukemashō."],
    hung:["Khi kỳ vọng khác nhau, hãy lắng nghe trước và dành không gian để mỗi người tự chọn.","期待が違うときは、まず話を聞き、それぞれの選択を尊重しましょう。","Kitai ga chigau toki wa, mazu hanashi o kiki, sorezore no sentaku o sonchō shimashō."]}},
];
export const lifeLines = {
  Mộc:["Hình tượng cây gợi một hành trình lớn lên qua từng mùa. Học điều mới, nuôi một mối quan hệ và truyền lại điều đã học là ba cách vun gốc.","木のように学び、人との縁を育て、経験を次の世代に伝えましょう。","Ki no yō ni manabi, hito to no en o sodate, keiken o tsugi no sedai ni tsutaemashō."],
  Hỏa:["Hình tượng ngọn lửa gợi một đời sống giàu sáng kiến. Điều đáng bồi đắp là khả năng khởi xướng, duy trì nhịp nghỉ và chia sẻ nhiệt huyết.","火のような情熱を生かし、休みながら周りの人にも力を分けましょう。","Hi no yō na jōnetsu o ikashi, yasuminagara mawari no hito ni mo chikara o wakemashō."],
  Thổ:["Hình tượng đất gợi một đời sống bền nhờ nền tảng. Một kỹ năng vững, một lời hứa giữ được và một chỗ cho gia đình là những viên gạch đầu tiên.","大地のように、技術と信頼を少しずつ積み重ねましょう。","Daichi no yō ni, gijutsu to shinrai o sukoshi zutsu tsumikasanemashō."],
  Kim:["Hình tượng kim loại gợi hành trình rèn giũa. Chọn điều có giá trị, luyện cho tinh và giữ sự mềm mỏng khi làm việc với người khác.","金属を磨くように技を磨き、人には柔らかく接しましょう。","Kinzoku o migaku yō ni waza o migaki, hito ni wa yawarakaku sesshimashō."],
  Thủy:["Hình tượng nước gợi một đời sống có khả năng thích nghi. Hãy giữ một hướng đi rõ, linh hoạt đổi cách và dành chỗ cho những cuộc gặp mới.","水のように、目標を保ちながら道を変え、新しい出会いを大切にしましょう。","Mizu no yō ni, mokuhyō o tamochinagara michi o kae, atarashii deai o taisetsu ni shimashō."],
};
export const vocabulary=[
  ["占い","うらない","uranai","bói toán"],["運勢","うんせい","unsei","vận trình"],["吉","きち","kichi","cát, thuận lợi"],
  ["凶","きょう","kyō","hung, bất lợi"],["星座","せいざ","seiza","chòm sao"],["方角","ほうがく","hōgaku","phương hướng"],
  ["気象","きしょう","kishō","khí tượng"],["音波","おんぱ","onpa","sóng âm"],["縁","えん","en","duyên, mối liên hệ"],
  ["信頼","しんらい","shinrai","sự tin cậy"],["家族","かぞく","kazoku","gia đình"],["陰陽五行","いんようごぎょう","in’yō gogyō","âm dương ngũ hành"],
];
