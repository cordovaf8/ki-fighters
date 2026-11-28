param($dir)
Add-Type -AssemblyName System.Speech
Get-ChildItem "$dir\r\*.wav" | % { $o=@(); try { $r=New-Object System.Speech.Recognition.SpeechRecognitionEngine; $r.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar)); $r.SetInputToWaveFile($_.FullName); while($true){ try{$x=$r.Recognize()}catch{break}; if(-not $x){break}; $o+=$x.Text} } catch { $o+=$_.Exception.Message }; "$($_.BaseName): $($o -join ' | ')" }
