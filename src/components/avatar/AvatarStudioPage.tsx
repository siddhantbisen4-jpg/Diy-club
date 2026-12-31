
import { useState } from "react";
import AvatarViewer from "../../components/avatar/AvatarViewer";

type Gender = "male" | "female";

export default function AvatarStudioPage() {
  const [gender, setGender] = useState<Gender>("male");

  return (
    <main className="min-h-screen bg-[#08090C] text-white px-4 py-10">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <p className="text-cyan-400 text-sm font-semibold tracking-widest">
            DIY CLUB
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-2">
            Avatar Studio
          </h1>

          <p className="text-gray-400 mt-3">
            Create your own personalized 3D identity.
          </p>
        </div>

        <div className="grid md:grid-cols-[1fr_320px] gap-6">

          <section className="rounded-2xl overflow-hidden border border-white/10 bg-[#151820]">
            <AvatarViewer gender={gender} />
          </section>

          <aside className="rounded-2xl border border-white/10 bg-[#151820] p-6">

            <h2 className="text-xl font-semibold mb-5">
              Choose Character
            </h2>

            <div className="grid grid-cols-2 gap-3">

              <button
                onClick={() => setGender("male")}
                className={`rounded-xl p-4 border transition ${
                  gender === "male"
                    ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                    : "border-white/10 text-gray-300 hover:border-white/40"
                }`}
              >
                <span className="block text-2xl mb-2">👨</span>
                Male
              </button>

              <button
                onClick={() => setGender("female")}
                className={`rounded-xl p-4 border transition ${
                  gender === "female"
                    ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                    : "border-white/10 text-gray-300 hover:border-white/40"
                }`}
              >
                <span className="block text-2xl mb-2">👩</span>
                Female
              </button>

            </div>

            <div className="border-t border-white/10 mt-7 pt-6">
              <h3 className="font-semibold mb-2">
                Customization
              </h3>

              <p className="text-sm text-gray-400">
                Skin tone, hairstyle, clothing, shoes and accessories
                will be added in the next stages.
              </p>
            </div>

          </aside>
        </div>
      </div>
    </main>
  );
}
