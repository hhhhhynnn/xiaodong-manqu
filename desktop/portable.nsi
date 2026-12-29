; 单文件版：第一次打开时把程序放到本机缓存目录，之后双击直接启动
Unicode true
!include "LogicLib.nsh"
!include "FileFunc.nsh"
Name "@NAME@"
Caption "@NAME@"
OutFile "${OUT}"
Icon "${ICON}"
RequestExecutionLevel user
SetCompressor zlib
BrandingText " "
AutoCloseWindow true
ShowInstDetails nevershow
InstallDir "$LOCALAPPDATA\@DIR@-App\${VER}"
SubCaption 3 "：正在布置小屋，第一次会慢几秒"
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "@NAME@"
VIAddVersionKey "FileDescription" "@NAME@（粉丝自制）"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "LegalCopyright" "粉丝自制，非官方"
Page instfiles
Function .onInit
  ${If} ${FileExists} "$INSTDIR\ready.txt"
  ${AndIf} ${FileExists} "$INSTDIR\@NAME@.exe"
    SetOutPath "$INSTDIR"
    ${GetParameters} $R0
  Exec '"$INSTDIR\@NAME@.exe" $R0'
    Quit
  ${EndIf}
FunctionEnd
Section
  SetOutPath "$INSTDIR"
  File /r "${SRC}\*.*"
  FileOpen $0 "$INSTDIR\ready.txt" w
  FileWrite $0 "ok"
  FileClose $0
  ${GetParameters} $R0
  Exec '"$INSTDIR\@NAME@.exe" $R0'
SectionEnd
