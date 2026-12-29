import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  MapPin,
  Smartphone,
  ShieldCheck,
  Sparkles,
  Landmark,
  ArrowRight,
  ChevronRight,
  LocateFixed,
  Clock3,
  Monitor,
  ScanLine,
  NotebookPen,
  Store,
  Utensils,
  Search,
  MessageCircle,
  ChevronLeft,
  CheckCircle2,
} from "lucide-react";
import type { Course } from "../types";
import film from "./size.webm";
import phone from "../images/illustrations/mobile_app_dev.svg";
import pc from "../images/illustrations/web_dev.svg";
type Row = [number, number, string, number, ...string[]];
declare const CATALOG: {
  lessons: Row[];
  dates: Record<number, string>;
  sources: string[];
  areas: {
    name: string;
    lat: number;
    lon: number;
    point: string;
    class: string;
    t1: string;
    t2: string;
  }[];
};
const { areas, lessons, sources, dates } = CATALOG;
const groups = [
  "Thiết bị & Internet",
  "Thủ tục công",
  "Ứng dụng AI",
  "An toàn số",
];
const icons = [
  Smartphone,
  ShieldCheck,
  Sparkles,
  Landmark,
  Landmark,
  ScanLine,
  Monitor,
  NotebookPen,
  Store,
  Utensils,
];
const courses = lessons.map(
  ([id, g, title]) =>
    ({ id, title, category: groups[g] }) satisfies Pick<
      Course,
      "id" | "title" | "category"
    >,
);
function App() {
  const [step, S] = useState(0);
  const [area, A] = useState(-1),
    [gps, G] = useState(""),
    [filter, F] = useState(-1),
    [id, I] = useState(0),
    [answer, R] = useState(""),
    [large, L] = useState(false),
    [msg, M] = useState("");
  const [done, D] = useState<number[]>(() => {
    try {
      const a = JSON.parse(localStorage.ivsCommunity);
      if (Array.isArray(a))
        return a.filter((x) => courses.some((c) => c.id === x));
    } catch {}
    return [];
  });
  function save(a: number[]) {
    try {
      if (a.length) localStorage.ivsCommunity = JSON.stringify(a);
      else localStorage.removeItem("ivsCommunity");
      D(a);
      M("");
    } catch {
      M("Máy không cho phép lưu. Bạn vẫn có thể học.");
    }
  }
  const dialog = React.useRef<HTMLDialogElement>(null),
    request = React.useRef(0);
  function locate() {
    let n = ++request.current;
    function fail() {
      if (request.current === n)
        G("Không lấy được vị trí. Hãy chọn bằng tay bên dưới.");
    }
    if (!navigator.geolocation) return fail();
    G("Đang tìm điểm mẫu…");
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        if (request.current !== n) return;
        const ds = areas.map(
          (a) =>
            Math.hypot(
              a.lat - c.latitude,
              (a.lon - c.longitude) * Math.cos((c.latitude * Math.PI) / 180),
            ) * 111,
        );
        let d = Math.min(...ds);
        G(
          d > 20
            ? "Chưa có điểm mẫu gần bạn."
            : "Gợi ý gần nhất theo tọa độ mẫu · " + areas[ds.indexOf(d)].name,
        );
      },
      fail,
      { timeout: 7000 },
    );
  }
  function go(i: number, f = -1) {
    I(i);
    S(0);
    F(f);
    R("");
    M("");
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("main")?.focus();
      window.scrollTo(0, 0);
    });
  }
  const a = areas[area],
    row = lessons.find((l) => l[0] === id);
  const Icon = icons[id - 1];
  return (
    <div className={large ? "large" : ""}>
      <header>
        <nav>
          <button className="brand" onClick={() => go(0)}>
            <BookOpen />
            IVS Learning
          </button>
          <button onClick={() => L(!large)} aria-label="Đổi cỡ chữ">
            {large ? "A−" : "A+"}
          </button>
          <button onClick={() => dialog.current?.showModal()}>
            <MapPin />
            {a?.name.split(" ·")[0] || "Chọn địa phương"}
          </button>
        </nav>
      </header>
      <main tabIndex={-1}>
        {!row ? (
          <>
            <section>
              <small>HỌC MIỄN PHÍ • KHÔNG CẦN TÀI KHOẢN</small>
              <h1>Hôm nay bạn muốn học gì?</h1>
              <div className="needs">
                {[Smartphone, Landmark, Sparkles].map((C, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      F(i);
                      document.getElementById("list")?.scrollIntoView();
                    }}
                  >
                    <C />
                    {
                      [
                        "Dùng điện thoại, máy tính",
                        "Làm thủ tục trực tuyến",
                        "Dùng AI mỗi ngày",
                      ][i]
                    }
                    <ChevronRight />
                  </button>
                ))}
              </div>
            </section>
            {a && (
              <aside>
                <b>{a.name} · Dữ liệu mẫu</b>
                <p>
                  {a.point} — {a.class}. Chưa có lịch thật.
                </p>
                {[a.t1, a.t2].map(
                  (url, i) =>
                    url.startsWith("https://") && (
                      <a key={i} href={url}>
                        {i ? "Việc làm" : "Thông tin thiết yếu"}{" "}
                      </a>
                    ),
                )}
              </aside>
            )}
            <div id="list">
              <h2>{filter === -1 ? "Bài học dễ bắt đầu" : groups[filter]}</h2>
              <div className="tabs">
                {["Tất cả", ...groups].map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={filter === i - 1}
                    onClick={() => F(i - 1)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="grid">
                {courses
                  .filter((c) => filter < 0 || c.category === groups[filter])
                  .map((c) => {
                    const C = icons[c.id - 1];
                    return (
                      <button
                        key={c.id}
                        className={"card g" + groups.indexOf(c.category)}
                        onClick={() => go(c.id, filter)}
                      >
                        <span>
                          <C />
                          {c.category}
                        </span>
                        <strong>{c.title}</strong>
                        <div>
                          <Clock3 />
                          {done.includes(c.id) ? "Đã hoàn thành" : "3 phút"}
                          <ArrowRight />
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          </>
        ) : (
          <article>
            <button onClick={() => go(0, filter)}>
              <ChevronLeft />
              Danh sách bài học
            </button>
            <h1>{row[2]}</h1>
            <small>Bài mẫu · Cập nhật {dates[id]}</small>
            {[1, 7].includes(id) && (
              <img alt="Minh họa thiết bị" src={id === 1 ? phone : pc} />
            )}
            {row.slice(4, 7).map((s, i) => {
              const C = [Icon, Search, CheckCircle2][i];
              return (
                <p key={i}>
                  <C /> <b>Bước {i + 1}. </b>
                  {s}
                </p>
              );
            })}
            {id === 1 && (
              <video
                controls
                preload="none"
                aria-label="Ba bước tăng cỡ chữ, nội dung như hướng dẫn trên"
                src={film}
              />
            )}
            <details>
              <summary>
                <MessageCircle /> Aivy hướng dẫn tôi
              </summary>
              <p>Hướng dẫn soạn sẵn · Bước {step + 1}/3</p>
              <p aria-live="polite">{row[4 + step]}</p>
              <button onClick={() => S((step + 1) % 3)}>
                {step === 2 ? "Xem lại từ đầu" : "Tôi đã làm xong, xem tiếp"}
              </button>
              <p>
                Nếu chưa chắc, đối chiếu với nguồn bên dưới. Không chia sẻ mật
                khẩu, OTP hay số căn cước.
              </p>
              <a href={sources[row[3]]} target="_blank" rel="noreferrer">
                Xem nguồn · {new URL(sources[row[3]]).hostname}
              </a>
            </details>
            <h2>Thực hành</h2>
            <p>{row[7]}</p>
            <b>{row[8]}</b>
            {(id % 2 ? [row[10], row[9]] : [row[9], row[10]]).map((s) => (
              <button key={s} onClick={() => R(s)}>
                {s}
              </button>
            ))}
            <div role="status">
              {answer &&
                (answer === row[9]
                  ? "Đúng rồi! " + row[6]
                  : "Hãy đọc lại bước 2 rồi thử lại.")}
            </div>
            {answer === row[9] && !done.includes(id) && (
              <button className="primary" onClick={() => save([...done, id])}>
                Lưu hoàn thành trên máy này
              </button>
            )}
            {done.includes(id) && <p>✓ Đã lưu trên máy này</p>}
            <button onClick={() => go(0, filter)}>
              Xem bài khác <ArrowRight />
            </button>
          </article>
        )}
        {msg}
        {done.length > 0 && (
          <aside>
            Đã học {done.length}/{lessons.length} bài{" "}
            <button
              onClick={() => {
                if (confirm("Xóa tiến độ trên máy này?")) save([]);
              }}
            >
              Xóa tiến độ
            </button>
          </aside>
        )}
        <footer>
          Bản thử nghiệm của IVS · Nội dung mẫu, chưa kiểm duyệt chính thức. Đây
          không phải cổng thông tin của cơ quan Nhà nước.
          <p>
            <a href={sources[0]}>Học thêm tại Bình dân học vụ số ↗</a>
          </p>
        </footer>
      </main>
      <dialog
        ref={dialog}
        onClose={() => {
          request.current++;
          G("");
        }}
      >
        <h2>Chọn địa phương</h2>
        <p>
          Địa điểm và lịch học đều là ví dụ. Nếu bạn chọn GPS, máy chỉ so sánh
          vị trí một lần, không lưu hay gửi tọa độ.
        </p>
        <button onClick={locate}>
          <LocateFixed />
          Dùng GPS một lần
        </button>
        <p role="status">{gps}</p>
        {[...areas, { name: "Không chọn địa phương" }].map((x, i) => (
          <button
            key={i}
            onClick={() => {
              A(i === areas.length ? -1 : i);
              dialog.current?.close();
              go(0);
            }}
          >
            {x.name}
          </button>
        ))}
        <button onClick={() => dialog.current?.close()}>Đóng</button>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
