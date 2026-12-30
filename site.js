// Số Zalo nhận lời nhắn đặt lịch
const ZALO = "0981485029";

const form = document.querySelector("#form-dat");
if (form) {
  const ten = form.querySelector("#ten");
  const dichVu = form.querySelector("#dich-vu");
  const loi = form.querySelector("#loi-ten");
  const bao = form.querySelector("#bao");

  // Trang dịch vụ mở form với dịch vụ chọn sẵn: index.html?dv=tri-mun#dat-lich
  const tuTrang = new URLSearchParams(location.search).get("dv");
  const khop = [...dichVu.options].find((o) => o.dataset.slug === tuTrang);
  if (khop) khop.selected = true;

  ten.addEventListener("input", () => { loi.textContent = ""; ten.removeAttribute("aria-invalid"); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!ten.value.trim()) {
      loi.textContent = "Nhập tên để spa biết cách xưng hô.";
      ten.setAttribute("aria-invalid", "true");
      ten.focus();
      return;
    }
    const d = new FormData(form);
    const dong = [`Chào Trinh Spa, tôi là ${d.get("ten").trim()}.`, `Tôi muốn đặt lịch: ${d.get("dichvu")}.`];
    if (d.get("ngay")) dong.push(`Ngày mong muốn: ${d.get("ngay").split("-").reverse().join("/")}.`);
    if (d.get("ghichu").trim()) dong.push(d.get("ghichu").trim());
    const loiNhan = dong.join("\n");

    // Chép trước, rồi mở Zalo: trình duyệt chỉ cho chép khi trang còn đang được chọn
    const chep = navigator.clipboard ? navigator.clipboard.writeText(loiNhan) : Promise.reject();
    window.open(`https://zalo.me/${ZALO}`, "_blank", "noopener");
    try {
      await chep;
      bao.textContent = "Đã chép lời nhắn. Dán vào khung chat Zalo rồi gửi để đặt lịch.";
    } catch {
      bao.textContent = `Chép lời nhắn này rồi gửi qua Zalo: ${loiNhan}`;
    }
  });
}
