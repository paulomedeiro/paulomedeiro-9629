import ReactWordcloud from "react-d3-cloud";

interface Word {
  text: string;
  value: number;
}

interface Props {
  words: Word[];
}

export default function WordCloud({ words }: Props) {
  if (!words.length) return null;

  const fontSizeMapper = (word: Word) => Math.log2(word.value + 1) * 14 + 12;
  const rotate = () => (Math.random() > 0.7 ? 90 : 0);

  return (
    <div className="w-full" style={{ height: 320 }}>
      <ReactWordcloud
        data={words}
        width={800}
        height={320}
        font="Sora"
        fontWeight="700"
        fontSize={fontSizeMapper}
        rotate={rotate}
        padding={4}
        fill={(_w: Word, i: number) => {
          const colors = ["#e63946", "#c1121f", "#ff6b6b", "#adb5bd", "#6c757d", "#f4a261"];
          return colors[i % colors.length];
        }}
        onWordClick={undefined}
      />
    </div>
  );
}
