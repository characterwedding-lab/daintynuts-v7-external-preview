window.dnV7SectionCopy = ({key,title,subtitle,formId,editorTitle,description,defaults}) => {
  const {translate:t, storageKey} = window.dnV7Language;
  const text = (value,fallback) => typeof value === "string" && value.trim() ? value : fallback;
  function heading() {
    const edits=null;
    return {title:text(edits?.title,t(title)),subtitle:text(edits?.subtitle,t(subtitle))};
  }
  function read() {
    const edits=null;
    return defaults.map(({id,name,rows}) => ({
      id, name:text(edits?.[id]?.name,t(name)),
      rows:rows.map(([tag,value],index)=>[tag,text(edits?.[id]?.rows?.[index],t(value))])
    }));
  }
  function body(section,esc,renderCTA) {
    return section.rows.filter(([tag])=>!["lead","review","intro","step","metric","practice","risk"].includes(tag)).map(([tag,value])=>tag==="cta" ? renderCTA(value) : tag==="ul"
      ? '<ul>'+value.split("\n").map(line=>'<li>'+esc(line)+'</li>').join("")+'</ul>'
      : '<'+tag+'>'+esc(value)+'</'+tag+'>').join("");
  }
  return {heading,read,body};
};
