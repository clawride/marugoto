import { starThemes } from "./palaceText.js";
import { civilDay, mod } from "./sky.js";

// These are editorial prompts for the house at the viewing day's branch.
const houseActions = {
  "Mệnh": ["Chọn một việc bạn muốn tự làm hôm nay. Cuối ngày, ghi lại phần mình đã làm được.", "今日、自分でやりたいことを一つ選び、夜にできたことを書きましょう。", "Kyō, jibun de yaritai koto o hitotsu erabi, yoru ni dekita koto o kakimashō."],
  "Phụ Mẫu": ["Hỏi người từng chăm sóc bạn một mẹo họ hay dùng. Nếu thấy hợp, hãy thử mẹo đó hôm nay.", "育ててくれた人に生活のこつを一つ聞いて、よさそうなら今日試しましょう。", "Sodatete kureta hito ni seikatsu no kotsu o hitotsu kiite, yosasō nara kyō tameshimashō."],
  "Phúc Đức": ["Nhớ lại một thói quen ở nhà từng làm bạn thấy dễ chịu. Hôm nay, dành ít phút làm lại việc ấy.", "家でほっとした習慣を思い出し、今日は少しだけやってみましょう。", "Ie de hotto shita shūkan o omoidashi, kyō wa sukoshi dake yatte mimashō."],
  "Điền Trạch": ["Dọn một góc nhỏ nơi bạn hay ngồi. Đặt món đồ hay dùng nhất vào chỗ dễ lấy.", "よく座る場所の周りを片づけ、よく使う物を取りやすい所に置きましょう。", "Yoku suwaru basho no mawari o katazuke, yoku tsukau mono o toriyasui tokoro ni okimashō."],
  "Quan Lộc": ["Chọn một bài học hoặc công việc đang dang dở. Làm xong một phần nhỏ mà bạn có thể đưa cho người khác xem.", "途中の勉強や仕事を一つ選び、人に見せられるところまで少し仕上げましょう。", "Tochū no benkyō ya shigoto o hitotsu erabi, hito ni miserareru tokoro made sukoshi shiagemashō."],
  "Nô Bộc": ["Rủ một người bạn cùng làm một việc ngắn. Trước khi bắt đầu, mỗi người chọn phần mình muốn phụ trách.", "友達を誘って短い作業を一緒にしましょう。始める前に、それぞれの役割を選びましょう。", "Tomodachi o sasotte mijikai sagyō o issho ni shimashō. Hajimeru mae ni, sorezore no yakuwari o erabimashō."],
  "Thiên Di": ["Chọn một nơi bạn muốn đến. Tìm đường trên bản đồ và đánh dấu một điểm dễ nhận ra trên đường đi.", "行きたい場所を選び、地図で道を調べて、目印を一つ見つけましょう。", "Ikitai basho o erabi, chizu de michi o shirabete, mejirushi o hitotsu mitsukemashō."],
  "Tật Ách": ["Nhìn lại lịch hôm nay. Chừa một khoảng nghỉ giữa hai việc thường khiến bạn phải vội.", "今日の予定を見て、いつも慌ててしまう二つの用事の間に休む時間を作りましょう。", "Kyō no yotei o mite, itsumo awatete shimau futatsu no yōji no aida ni yasumu jikan o tsukurimashō."],
  "Tài Bạch": ["Trước khi mua món đồ đang muốn có, hãy xem ở nhà đã có thứ nào dùng được cho việc đó chưa.", "欲しい物を買う前に、家に代わりに使える物があるか探しましょう。", "Hoshii mono o kau mae ni, ie ni kawari ni tsukaeru mono ga aru ka sagashimashō."],
  "Tử Tức": ["Chọn một điều bạn biết làm và chỉ cho người muốn học. Làm mẫu một lần, rồi để họ tự thử.", "得意なことを習いたい人に教えましょう。一度見せてから、自分で試してもらいましょう。", "Tokui na koto o naraitai hito ni oshiemashō. Ichido misete kara, jibun de tameshite moraimashō."],
  "Phu Thê": ["Dành vài phút cho người bạn quý. Hỏi xem gần đây có chuyện nhỏ nào làm họ vui.", "大切な人と少し話して、最近うれしかった小さな出来事を聞いてみましょう。", "Taisetsu na hito to sukoshi hanashite, saikin ureshikatta chiisana dekigoto o kiite mimashō."],
  "Huynh Đệ": ["Nhắn cho anh chị em hoặc một người bạn thân. Nhắc lại một kỷ niệm mà cả hai cùng nhớ.", "きょうだいや親しい友達に連絡して、二人で過ごした思い出を一つ話しましょう。", "Kyōdai ya shitashii tomodachi ni renraku shite, futari de sugoshita omoide o hitotsu hanashimashō."],
};

const starPrompts = {
  lead: ["Tự chọn bước đầu tiên và nói rõ phần nào bạn có thể làm.", "最初の一歩を自分で選び、できることを言葉にしましょう。", "Saisho no ippo o jibun de erabi, dekiru koto o kotoba ni shimashō."],
  keep: ["Nhớ lại lần trước điều gì đã giúp ích. Giữ lấy một điều đó để dùng hôm nay.", "前に役に立ったことを一つ思い出し、今日も生かしましょう。", "Mae ni yaku ni tatta koto o hitotsu omoidashi, kyō mo ikashimashō."],
  plan: ["Viết hai bước cần làm ra giấy. Khoanh bước dễ nhất và bắt đầu từ đó.", "やることを二つ紙に書き、簡単な方に丸をつけて、そこから始めましょう。", "Yaru koto o futatsu kami ni kaki, kantan na hō ni maru o tsukete, soko kara hajimemashō."],
  bond: ["Hỏi một người bạn tin xem họ sẽ làm thế nào. Nghe hết câu rồi chọn điều hợp với bạn.", "信頼できる人にやり方を聞き、最後まで聞いてから自分に合うものを選びましょう。", "Shinrai dekiru hito ni yarikata o kiki, saigo made kiite kara jibun ni au mono o erabimashō."],
  change: ["Thử đổi một chi tiết nhỏ trong cách làm quen thuộc. Cuối ngày, xem cách nào dễ hơn.", "いつものやり方を一つだけ変え、夜にどちらが楽だったか振り返りましょう。", "Itsumo no yarikata o hitotsu dake kae, yoru ni dochira ga raku datta ka furikaerimashō."],
};

// Specific examples for the three topic cards, in the same star styles used by the life reading.
const topicExamples = {
  "Phu Thê": {
    lead: ["Chủ động hẹn một lúc cả hai đều rảnh.", "二人とも空いている時間を選んで誘いましょう。", "Futari tomo aite iru jikan o erande sasoimashō."],
    keep: ["Nhắc lại một việc nhỏ người ấy từng làm cho bạn và nói lời cảm ơn.", "相手がしてくれた小さなことを思い出して、お礼を伝えましょう。", "Aite ga shite kureta chiisana koto o omoidashite, orei o tsutaemashō."],
    plan: ["Trước khi nói chuyện, viết ra một điều bạn muốn hỏi.", "話す前に、聞きたいことを一つ書きましょう。", "Hanasu mae ni, kikitai koto o hitotsu kakimashō."],
    bond: ["Thử nhắc lại điều bạn vừa nghe để xem mình hiểu đúng chưa.", "聞いたことを自分の言葉で言い直し、合っているか確かめましょう。", "Kiita koto o jibun no kotoba de iinaoshi, atte iru ka tashikamemashō."],
    change: ["Rủ người bạn quý thử một trò chơi mới cùng bạn.", "大切な人を誘って、新しい遊びを一緒に試しましょう。", "Taisetsu na hito o sasotte, atarashii asobi o issho ni tameshimashō."],
  },
  "Quan Lộc": {
    lead: ["Chọn một việc bạn có thể phụ trách và hẹn giờ báo kết quả.", "自分で担当できる作業を選び、結果を伝える時間を決めましょう。", "Jibun de tantō dekiru sagyō o erabi, kekka o tsutaeru jikan o kimemashō."],
    keep: ["Mở lại một bài đã làm tốt và dùng nó làm mẫu cho việc hôm nay.", "前にうまくできたものを見て、今日の見本にしましょう。", "Mae ni umaku dekita mono o mite, kyō no mihon ni shimashō."],
    plan: ["Chia việc khó nhất thành hai bước và thử bước đầu trong năm phút.", "難しい作業を二つに分け、最初の手順を五分だけ試しましょう。", "Muzukashii sagyō o futatsu ni wake, saisho no tejun o gofun dake tameshimashō."],
    bond: ["Đưa bản nháp cho một người xem và hỏi chỗ nào cần rõ hơn.", "下書きを人に見せて、分かりにくい所を聞きましょう。", "Shitagaki o hito ni misete, wakarinikui tokoro o kikimashō."],
    change: ["Nếu mắc ở một bước, thử vẽ sơ đồ để tìm cách làm khác.", "行き詰まったら、図を描いて別のやり方を探しましょう。", "Ikizumattara, zu o kaite betsu no yarikata o sagashimashō."],
  },
  "Tử Tức": {
    lead: ["Khi cùng làm việc nhà, hãy làm mẫu một lượt rồi đổi vai.", "家の手伝いでは、一度見本を見せてから役割を交代しましょう。", "Ie no tetsudai de wa, ichido mihon o misete kara yakuwari o kōtai shimashō."],
    keep: ["Chọn một việc gia đình từng thích làm cùng nhau và dành mười phút làm lại.", "家族が好きだったことを、十分だけ一緒にやってみましょう。", "Kazoku ga suki datta koto o, juppun dake issho ni yatte mimashō."],
    plan: ["Khi chỉ ai đó một việc, hãy cho họ thử từng bước một.", "何かを教えるときは、一つずつ試してもらいましょう。", "Nanika o oshieru toki wa, hitotsu zutsu tameshite moraimashō."],
    bond: ["Hỏi người nhà muốn bạn ngồi cùng hay giúp một tay.", "そばにいてほしいか、手伝ってほしいか、家族に聞きましょう。", "Soba ni ite hoshii ka, tetsudatte hoshii ka, kazoku ni kikimashō."],
    change: ["Để một người khác chọn trò chơi hoặc việc cùng làm hôm nay.", "今日は一緒にする遊びや作業を、ほかの人に選んでもらいましょう。", "Kyō wa issho ni suru asobi ya sagyō o, hoka no hito ni erande moraimashō."],
  },
};

function houseAt(chart, index) {
  const house = chart[index];
  const source = house.stars.length ? house : chart[(index + 6) % 12];
  const star = source.stars[0];
  return { house, star, style: starThemes[star][0], borrowed: source !== house };
}

// From the viewing day's stem element to the birth day's stem element in the generating cycle.
const elementCycle = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
const checkpoints = [
  ["Trước khi kết thúc ngày, đánh dấu một việc quen thuộc bạn đã làm xong.", "一日の終わりに、いつものことで今日できたものに印をつけましょう。", "Ichinichi no owari ni, itsumo no koto de kyō dekita mono ni shirushi o tsukemashō."],
  ["Nếu ai giúp bạn hôm nay, ghi lại mẹo nào của họ mà lần sau bạn có thể tự dùng.", "今日助けてもらったら、次は自分で使えるこつを書き留めましょう。", "Kyō tasukete morattara, tsugi wa jibun de tsukaeru kotsu o kakitomemashō."],
  ["Nếu thấy mình phải làm vội, dừng lại và kiểm tra xem có bỏ sót bước nào không.", "急いでいると気づいたら、いったん止まって、抜けた手順がないか確かめましょう。", "Isoide iru to kizuitara, ittan tomatte, nuketa tejun ga nai ka tashikamemashō."],
  ["Trước khi sửa việc đang làm, chọn một dấu hiệu nhỏ để biết cách mới có tốt hơn không.", "やり方を変える前に、よくなったか分かる目印を一つ決めましょう。", "Yarikata o kaeru mae ni, yoku natta ka wakaru mejirushi o hitotsu kimemashō."],
  ["Trước khi nhận giúp người khác, nhìn lại phần việc của bạn và xem mình còn bao nhiêu thời gian.", "人を手伝う前に、自分の用事を見直して、残り時間を確かめましょう。", "Hito o tetsudau mae ni, jibun no yōji o minaoshite, nokori jikan o tashikamemashō."],
];

export function dailyAdvice(reading, date) {
  const chart = reading.chart.chart;
  const dayBranch = mod(civilDay(date) + 49, 12);
  const focus = houseAt(chart, dayBranch);
  const topics = {};
  for (const [palace, examples] of Object.entries(topicExamples)) {
    const index = chart.findIndex(house => house.palace === palace);
    const theme = houseAt(chart, index);
    const offset = mod(dayBranch - index, 12);
    const tone = offset === 6 ? "hung" : [0, 4, 8].includes(offset) ? "cat" : reading.type;
    topics[palace] = { ...theme, tone, example: examples[theme.style] };
  }
  const relation = mod(elementCycle.indexOf(reading.birthDayElement) - elementCycle.indexOf(reading.todayElement), 5);
  return { ...focus, action: houseActions[focus.house.palace], method: starPrompts[focus.style], checkpoint: checkpoints[relation], topics };
}
