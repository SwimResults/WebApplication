import { Component, inject, ChangeDetectionStrategy } from "@angular/core";
import {
    MAT_DIALOG_DATA,
    MatDialogRef,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose
} from "@angular/material/dialog";
import {MatFormField, MatLabel} from "@angular/material/select";
import {MatInput} from "@angular/material/input";
import {ReactiveFormsModule, FormsModule} from "@angular/forms";
import {MatButton} from "@angular/material/button";
import {ImportFileRequest} from '@swimresults/angular';

@Component({
    selector: 'sr-admin-import-text-dialog',
    templateUrl: './admin-import-text-dialog.component.html',
    styleUrls: ['./admin-import-text-dialog.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatDialogTitle, MatDialogContent, MatFormField, MatLabel, MatInput, ReactiveFormsModule, FormsModule, MatDialogActions, MatButton, MatDialogClose]
})
export class AdminImportTextDialogComponent {
    dialogRef = inject<MatDialogRef<AdminImportTextDialogComponent>>(MatDialogRef);
    data = inject<ImportFileRequest>(MAT_DIALOG_DATA);


    onNoClick(): void {
        this.dialogRef.close();
    }
}
